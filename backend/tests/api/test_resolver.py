from fastapi.testclient import TestClient

from app.main import app

cliente = TestClient(app)

CASO_3 = {
    "objetivo": "max",
    "coef_objetivo": ["3", "5"],
    "restricciones": [
        {"coeficientes": ["1", ""], "signo": "<=", "lado_derecho": "4"},
        {"coeficientes": ["", "2"], "signo": "<=", "lado_derecho": "12"},
        {"coeficientes": ["3", "2"], "signo": "<=", "lado_derecho": "18"},
    ],
}


def test_resuelve_el_caso_3_de_punta_a_punta() -> None:
    respuesta = cliente.post("/api/v1/resolver", json=CASO_3)

    assert respuesta.status_code == 200
    datos = respuesta.json()
    assert datos["clasificacion"]["tipo"] == "normal"
    assert datos["estado"] == "optimo"
    assert datos["resultado"] == {
        "variables": {"x1": "2", "x2": "6"},
        "holguras": {"S1": "2", "S2": "0", "S3": "0"},
        "z": "36",
    }


def test_cada_paso_trae_su_tabla_con_fracciones_como_texto() -> None:
    pasos = cliente.post("/api/v1/resolver", json=CASO_3).json()["pasos"]
    tipos = [paso["tipo"] for paso in pasos]
    pivote = pasos[tipos.index("fila_pivote")]

    assert tipos[:2] == ["modelo_original", "clasificacion"]
    assert tipos[-1] == "lectura_resultado"
    assert pivote["latex"] == r"R_{2}' = \frac{1}{2}\,R_{2}"
    assert pivote["operacion"]["despues"] == ["0", "1", "0", "1/2", "0", "6"]
    assert pivote["tabla"]["base"] == ["S1", "x2", "S3"]
    assert pivote["tabla"]["cb"] == ["0", "5", "0"]
    assert pasos[-1]["tabla"]["valor_z"] == "36"


def test_la_razon_viaja_con_las_filas_que_no_se_consideran() -> None:
    pasos = cliente.post("/api/v1/resolver", json=CASO_3).json()["pasos"]
    razon = next(paso for paso in pasos if paso["tipo"] == "prueba_razon")

    assert razon["razones"][0] == {
        "fila": "S1",
        "participa": False,
        "calculo": "4 ÷ 0",
        "resultado": None,
        "motivo": "división entre 0: no se considera (daría infinito)",
        "menor": False,
    }


def test_no_acotado_responde_sin_resultado() -> None:
    problema = {
        "objetivo": "max",
        "coef_objetivo": ["1", "1"],
        "restricciones": [{"coeficientes": ["1", "-1"], "signo": "<=", "lado_derecho": "1"}],
    }

    datos = cliente.post("/api/v1/resolver", json=problema).json()

    assert datos["estado"] == "no_acotado"
    assert datos["resultado"] is None


def test_resuelve_el_ejemplo_del_profesor_con_dos_fases() -> None:
    problema = {
        "objetivo": "max",
        "coef_objetivo": ["10", "15"],
        "restricciones": [
            {"coeficientes": ["1", ""], "signo": "<=", "lado_derecho": "400"},
            {"coeficientes": ["15", "20"], "signo": ">=", "lado_derecho": "500"},
            {"coeficientes": ["", "8"], "signo": "=", "lado_derecho": "100"},
        ],
    }

    respuesta = cliente.post("/api/v1/resolver", json=problema)

    assert respuesta.status_code == 200
    datos = respuesta.json()
    assert datos["clasificacion"]["tipo"] == "extendido"
    assert datos["estado"] == "optimo"
    assert datos["resultado"]["variables"] == {"x1": "400", "x2": "25/2"}
    assert datos["resultado"]["z"] == "8375/2"
    assert {paso["fase"] for paso in datos["pasos"]} == {None, 1, 2}
