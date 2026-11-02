from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.db.models import Base
from app.db.session import obtener_sesion
from app.main import app
from app.repositories import problemas as repositorio
from app.schemas.problema import Problema
from app.services.resolucion import resolver_problema

# Klee-Minty de 6 variables: entrada legal y diminuta cuyo desarrollo pasa de 1 MB.
KLEE_MINTY = {
    "objetivo": "max",
    "coef_objetivo": [str(2 ** (6 - j)) for j in range(1, 7)],
    "restricciones": [
        {
            "coeficientes": [
                str(2 ** (i - j + 1)) if j < i else ("1" if j == i else "0") for j in range(1, 7)
            ],
            "signo": "<=",
            "lado_derecho": str(5**i),
        }
        for i in range(1, 7)
    ],
}

CASO_3 = {
    "objetivo": "max",
    "coef_objetivo": ["3", "5"],
    "restricciones": [
        {"coeficientes": ["1", ""], "signo": "<=", "lado_derecho": "4"},
        {"coeficientes": ["", "2"], "signo": "<=", "lado_derecho": "12"},
        {"coeficientes": ["3", "2"], "signo": "<=", "lado_derecho": "18"},
    ],
}


@pytest.fixture
def cliente() -> Iterator[TestClient]:
    """Cliente con una base de datos SQLite en memoria, solo para la prueba."""
    motor = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(motor)

    def sesion_de_prueba() -> Iterator[Session]:
        with Session(motor) as sesion:
            yield sesion

    app.dependency_overrides[obtener_sesion] = sesion_de_prueba
    yield TestClient(app)
    app.dependency_overrides.clear()
    motor.dispose()


def test_guardar_devuelve_el_enlace_y_el_desarrollo(cliente: TestClient) -> None:
    respuesta = cliente.post("/api/v1/problemas", json={"titulo": "Tarea 3", "problema": CASO_3})

    assert respuesta.status_code == 201
    datos = respuesta.json()
    assert datos["titulo"] == "Tarea 3"
    assert len(datos["slug"]) >= 8
    assert datos["solucion"]["resultado"]["z"] == "36"
    assert datos["problema"]["coef_objetivo"] == ["3", "5"]


def test_abrir_por_el_enlace_devuelve_lo_guardado(cliente: TestClient) -> None:
    guardado = cliente.post("/api/v1/problemas", json={"problema": CASO_3}).json()

    respuesta = cliente.get(f"/api/v1/problemas/{guardado['slug']}")

    assert respuesta.status_code == 200
    abierto = respuesta.json()
    assert abierto["problema"] == guardado["problema"]
    assert abierto["solucion"]["resultado"] == guardado["solucion"]["resultado"]
    assert len(abierto["solucion"]["pasos"]) == len(guardado["solucion"]["pasos"])
    assert abierto["titulo"] == "Problema sin título"


def test_guarda_los_coeficientes_en_blanco_como_cero(cliente: TestClient) -> None:
    guardado = cliente.post("/api/v1/problemas", json={"problema": CASO_3}).json()

    abierto = cliente.get(f"/api/v1/problemas/{guardado['slug']}").json()

    assert abierto["problema"]["restricciones"][0]["coeficientes"] == ["1", "0"]


def test_guarda_tambien_los_problemas_con_dos_fases(cliente: TestClient) -> None:
    profesor = {
        "objetivo": "max",
        "coef_objetivo": ["10", "15"],
        "restricciones": [
            {"coeficientes": ["1", ""], "signo": "<=", "lado_derecho": "400"},
            {"coeficientes": ["15", "20"], "signo": ">=", "lado_derecho": "500"},
            {"coeficientes": ["", "8"], "signo": "=", "lado_derecho": "100"},
        ],
    }

    guardado = cliente.post("/api/v1/problemas", json={"problema": profesor}).json()
    abierto = cliente.get(f"/api/v1/problemas/{guardado['slug']}").json()

    assert abierto["solucion"]["clasificacion"]["tipo"] == "extendido"
    assert abierto["solucion"]["resultado"]["z"] == "8375/2"
    assert abierto["problema"]["restricciones"][2]["signo"] == "="


def test_cada_problema_recibe_un_enlace_distinto(cliente: TestClient) -> None:
    primero = cliente.post("/api/v1/problemas", json={"problema": CASO_3}).json()
    segundo = cliente.post("/api/v1/problemas", json={"problema": CASO_3}).json()

    assert primero["slug"] != segundo["slug"]


def test_un_enlace_que_no_existe_responde_404(cliente: TestClient) -> None:
    respuesta = cliente.get("/api/v1/problemas/noexiste")

    assert respuesta.status_code == 404
    assert "revisa el enlace" in respuesta.json()["detail"]


def test_rechaza_un_problema_invalido(cliente: TestClient) -> None:
    datos = {"problema": {"objetivo": "max", "coef_objetivo": [], "restricciones": []}}

    assert cliente.post("/api/v1/problemas", json=datos).status_code == 422


def test_sin_base_de_datos_responde_503() -> None:
    sin_bd = TestClient(app)

    assert sin_bd.post("/api/v1/problemas", json={"problema": CASO_3}).status_code == 503
    assert sin_bd.get("/api/v1/problemas/abc123").status_code == 503


def test_no_guarda_el_desarrollo_enorme_pero_el_enlace_sigue_funcionando(
    cliente: TestClient,
) -> None:
    """Un 6×6 así ocupa más de 1 MB por fila y llenaría el plan gratuito en unos mil enlaces.

    Se guarda solo el problema; al abrir el enlace el desarrollo se rehace y es el mismo.
    """
    esperado = cliente.post("/api/v1/resolver", json=KLEE_MINTY).json()
    guardado = cliente.post(
        "/api/v1/problemas", json={"titulo": "Klee-Minty", "problema": KLEE_MINTY}
    )
    assert guardado.status_code == 201

    abierto = cliente.get(f"/api/v1/problemas/{guardado.json()['slug']}")

    assert abierto.status_code == 200
    assert abierto.json()["solucion"] == esperado
    assert abierto.json()["problema"]["coef_objetivo"] == KLEE_MINTY["coef_objetivo"]


def test_guarda_el_desarrollo_que_cabe_y_descarta_solo_el_enorme() -> None:
    """El caso normal se guarda entero; el que no cabe deja la marca y se rehace al leerlo."""
    motor = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(motor)

    with Session(motor) as sesion:
        normal = Problema.model_validate(CASO_3)
        registro = repositorio.guardar(sesion, "Caso 3", normal, resolver_problema(normal))
        assert registro.soluciones[0].resultado != repositorio.SIN_DESARROLLO
        assert repositorio.ultima_solucion(registro) is not None

        enorme = Problema.model_validate(KLEE_MINTY)
        guardado = repositorio.guardar(sesion, "Klee-Minty", enorme, resolver_problema(enorme))
        assert guardado.soluciones[0].resultado == repositorio.SIN_DESARROLLO
        assert repositorio.tiene_solucion(guardado)
        assert repositorio.ultima_solucion(guardado) is None

    motor.dispose()
