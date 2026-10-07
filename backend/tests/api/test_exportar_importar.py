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


def test_exportar_json_devuelve_el_problema_y_todos_los_pasos() -> None:
    respuesta = cliente.post("/api/v1/exportar/json", json={"problema": CASO_3})

    assert respuesta.status_code == 200
    archivo = respuesta.json()
    assert archivo["formato"] == "simplex-paso-a-paso"
    assert archivo["version_formato"] == 1
    assert archivo["titulo"] == "Max 3x1 + 5x2"
    assert archivo["problema"]["coef_objetivo"] == ["3", "5"]
    assert archivo["solucion"]["resultado"]["z"] == "36"
    assert len(archivo["solucion"]["pasos"]) > 10
    assert archivo["exportado_en"] is not None


def test_exportar_json_sugiere_el_nombre_del_archivo() -> None:
    respuesta = cliente.post("/api/v1/exportar/json", json={"problema": CASO_3})

    cabecera = respuesta.headers["content-disposition"]
    assert cabecera == 'attachment; filename="max-3x1-5x2.simplex.json"'


def test_exportar_json_acepta_un_titulo_propio() -> None:
    peticion = {"problema": CASO_3, "titulo": "Tarea 3 - ejercicio 2"}

    respuesta = cliente.post("/api/v1/exportar/json", json=peticion)

    assert respuesta.json()["titulo"] == "Tarea 3 - ejercicio 2"
    assert respuesta.headers["content-disposition"].endswith('tarea-3-ejercicio-2.simplex.json"')


def test_exportar_json_rechaza_un_problema_invalido() -> None:
    peticion = {"problema": {"objetivo": "maximizar", "coef_objetivo": [], "restricciones": []}}

    assert cliente.post("/api/v1/exportar/json", json=peticion).status_code == 422
