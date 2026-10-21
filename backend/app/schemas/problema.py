from typing import Literal, Self

from pydantic import BaseModel, Field, model_validator

from app.schemas.fraccion import FraccionDeEntrada

MAX_VARIABLES = 6
MAX_RESTRICCIONES = 6

Objetivo = Literal["max", "min"]
Signo = Literal["<=", ">=", "="]


class Restriccion(BaseModel):
    coeficientes: list[FraccionDeEntrada] = Field(min_length=1, max_length=MAX_VARIABLES)
    signo: Signo
    lado_derecho: FraccionDeEntrada


class Problema(BaseModel):
    """Modelo de programación lineal tal como lo escribe el usuario."""

    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "objetivo": "max",
                    "coef_objetivo": ["10", "15"],
                    "restricciones": [
                        {"coeficientes": ["1", ""], "signo": "<=", "lado_derecho": "400"},
                        {"coeficientes": ["15", "20"], "signo": ">=", "lado_derecho": "500"},
                        {"coeficientes": ["", "8"], "signo": "=", "lado_derecho": "100"},
                    ],
                }
            ]
        }
    }

    objetivo: Objetivo
    coef_objetivo: list[FraccionDeEntrada] = Field(min_length=1, max_length=MAX_VARIABLES)
    restricciones: list[Restriccion] = Field(min_length=1, max_length=MAX_RESTRICCIONES)

    @model_validator(mode="after")
    def validar_que_no_sea_todo_cero(self) -> Self:
        """Un modelo con todo en cero no es un problema: Z vale 0 y las filas no dicen nada.

        La misma regla está en el frontend (`features/modelo/reglas.ts`) para avisar antes de
        enviar; esta es la que manda, porque a la API se puede llegar sin pasar por la pantalla.
        """
        if all(coeficiente == 0 for coeficiente in self.coef_objetivo):
            raise ValueError(
                "La función objetivo no puede ser toda cero: escribe al menos un coeficiente "
                "distinto de 0"
            )
        for numero, restriccion in enumerate(self.restricciones, start=1):
            if all(coeficiente == 0 for coeficiente in restriccion.coeficientes):
                raise ValueError(
                    f"La restricción {numero} tiene todos los coeficientes en 0: escribe al "
                    f"menos uno distinto de 0"
                )
        return self

    @model_validator(mode="after")
    def validar_cantidad_de_coeficientes(self) -> Self:
        cantidad = len(self.coef_objetivo)
        for numero, restriccion in enumerate(self.restricciones, start=1):
            if len(restriccion.coeficientes) != cantidad:
                raise ValueError(
                    f"La restricción {numero} tiene {len(restriccion.coeficientes)} "
                    f"coeficientes y deben ser {cantidad}, uno por variable"
                )
        return self
