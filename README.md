

\# Sistema web de gestión y priorización del mantenimiento



Proyecto de grado — Ingeniería de Sistemas  

Universidad Nacional Abierta y a Distancia (UNAD)  

Contexto de aplicación: pequeñas y medianas empresas de Yarumal, Antioquia, Colombia.



\## Descripción



Aplicación web para apoyar la gestión del mantenimiento de equipos, centralizando registros de activos, fallas, intervenciones, órdenes de trabajo y evaluaciones de criticidad.



La solución incorpora analítica descriptiva y reglas de priorización transparentes como apoyo a las decisiones del personal responsable del mantenimiento.



\## Tecnologías



\- Frontend: React, TypeScript y Vite.

\- Backend: Python, Django y Django REST Framework.

\- Base de datos: PostgreSQL.

\- Integración: API REST.

\- Control de versiones: Git y GitHub.



\## Funcionalidades



1\. Registro y consulta de activos y equipos.

2\. Consulta de hojas de vida de equipos.

3\. Registro de fallas e intervenciones.

4\. Creación y seguimiento de órdenes de trabajo.

5\. Evaluación ponderada de criticidad.

6\. Sugerencia de prioridad según criticidad registrada.

7\. Indicadores y visualizaciones de mantenimiento.



\## Estructura del proyecto



\- `Backend/`: modelos, servicios REST, migraciones y configuración Django.

\- `Frontend/`: interfaz de usuario, vistas, componentes y servicios de comunicación con la API.



\## Ejecución local



\### Backend



Crear y activar un entorno virtual de Python.



Instalar dependencias:



```bash

pip install -r Backend/requirements.txt

```



Crear `Backend/.env` a partir de `Backend/.env.example`, configurar PostgreSQL y definir una clave `DJANGO\_SECRET\_KEY` generada de forma segura.



Crear la base de datos indicada en la configuración y ejecutar:



```bash

cd Backend

python manage.py migrate

python manage.py runserver 127.0.0.1:8000

```



\### Frontend



En otra terminal:



```bash

cd Frontend

npm install

```



Crear `Frontend/.env.local` con:



```env

VITE\_API\_URL=http://127.0.0.1:8000/api

```



Iniciar:



```bash

npm run dev -- --port 3000

```



Acceder a `http://localhost:3000`.



\## Pruebas realizadas



Se efectuaron comprobaciones de operaciones CRUD, integración entre frontend y API REST, persistencia de registros, evaluación de criticidad y sugerencia de prioridades.



Las pruebas se realizaron en un entorno local con datos ficticios.



\## Limitaciones



\- No es un sistema desplegado en producción.

\- No incorpora modelos predictivos de inteligencia artificial.

\- Los indicadores requieren datos suficientes y consistentes.

\- La validación formal en un entorno relevante debe documentarse por separado.

\- La configuración actual es de desarrollo; no debe utilizarse directamente para producción.



\## Estado académico



Prototipo web funcional desarrollado durante la Fase 4 del proyecto de grado de la UNAD.



La demostración funcional local no constituye por sí sola evidencia suficiente para afirmar un nivel TRL 5.



\## Autoría



Proyecto académico de Ingeniería de Sistemas — UNAD.



