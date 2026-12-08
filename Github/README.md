# Github

## Únete a Univers42

[Solicita una invitación en la conversación de la comunidad](https://github.com/orgs/Univers42/discussions/3). Comenta desde tu cuenta de GitHub para que los responsables puedan revisar tu solicitud.

[Solicitar acceso como miembro](https://univers42.github.io/Github/join/) · [Panel de administración](https://univers42-membership.growingblackbird32.chatgpt.site/admin/membership)

Las personas que quieran colaborar pueden enviar su usuario de GitHub desde `/join`. Las solicitudes se guardan en una cola privada para revisión.

La versión pública recibe solicitudes desde GitHub Pages y las guarda en el almacenamiento privado del servicio. El panel público de administración exige iniciar sesión con la cuenta autorizada.

### Ejecutar una instancia independiente con Express

1. Instala las dependencias con `npm install` y genera la presentación con `npm run build`.
2. Ejecuta `npm start` en un servidor Node.js 20 con HTTPS. Configura `MEMBERSHIP_ADMIN_PASSWORD` con una contraseña aleatoria y `MEMBERSHIP_DATA_DIR` con una ruta persistente privada, fuera de `dist/` y `src/`. Usa una sola instancia del servidor para la cola.
3. Comparte la URL pública del servidor terminada en `/join`. La presentación en GitHub Pages es estática. El formulario necesita el servidor Express.

### Revisar solicitudes

1. Abre `/admin/membership` en el mismo servidor. Usa `admin` como usuario y la contraseña de `MEMBERSHIP_ADMIN_PASSWORD`.
2. Revisa el perfil del solicitante. El formulario recoge el usuario que introduce la persona. Las invitaciones solo las puede aceptar el titular de la cuenta en GitHub.
3. Para aprobar una solicitud, abre [Univers42 → People](https://github.com/orgs/Univers42/people), selecciona **Invite member**, busca el usuario y envía la invitación con el rol **Member**.
4. Registra la invitación en el panel o marca la solicitud como rechazada. GitHub añadirá a la persona cuando acepte la invitación.
