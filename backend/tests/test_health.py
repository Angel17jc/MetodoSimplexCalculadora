from fastapi.testclient import TestClient

from app.main import app

cliente = TestClient(app)


def test_health_responde_ok() -> None:
    respuesta = cliente.get("/api/v1/health")

    assert respuesta.status_code == 200
    assert respuesta.json()["estado"] == "ok"


def test_health_avisa_si_no_hay_base_de_datos() -> None:
    # Las pruebas corren sin DATABASE_URL: guardar y compartir quedan desactivados.
    assert cliente.get("/api/v1/health").json()["base_de_datos"] is False
