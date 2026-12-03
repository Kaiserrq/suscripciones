# Ciclo

Panel personal en español para registrar suscripciones, anticipar cobros y saber cuándo vence una prueba gratis. Inicia sesión con un enlace enviado a tu correo para consultar los mismos registros en otros dispositivos.

El selector de tema permite alternar entre claro y oscuro. Ciclo sigue el tema del dispositivo hasta que eliges una preferencia. En **Vencimientos**, cambia de mes y selecciona un día para ver sus renovaciones, pagos y cierres de prueba. Puedes pausar el globo. Sus puntos terrestres proceden de datos cartográficos de dominio público. [Natural Earth](https://www.naturalearthdata.com/downloads/110m-physical-vectors/)

## Probar en tu equipo

Con Node.js 22.12 o posterior, ejecuta estos comandos en la carpeta del proyecto.

```bash
npm ci
npm run dev
```

Abre `http://localhost:5173`. Si todavía no has configurado Supabase, el panel empieza vacío en modo local. Las suscripciones que agregues se guardan en ese navegador. Usa el modo con inicio de sesión para guardar datos personales en la nube.

## Activar el enlace de acceso y el guardado privado

1. Crea un proyecto en Supabase. Abre **SQL Editor** y ejecuta [supabase/schema.sql](supabase/schema.sql). El esquema activa Row Level Security para que cada cuenta solo pueda consultar y modificar sus propios registros. [Documentación de RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)
2. En **Authentication → Sign In / Providers**, habilita **Email** y **Allow new users to sign up** para el primer acceso. Usa las plantillas de correo predeterminadas de Supabase con el enlace de confirmación. [Acceso por enlace](https://supabase.com/docs/guides/auth/auth-email-passwordless)
3. En **Authentication → URL Configuration**, configura como **Site URL** el origen principal de Ciclo. Para probar en tu equipo, usa `http://localhost:5173` y agrega `http://localhost:5173/` a **Redirect URLs**. Abre el enlace del correo una vez para iniciar sesión. [Configurar las redirecciones](https://supabase.com/docs/guides/auth/redirect-urls)
4. Copia [.env.example](.env.example) a `.env.local`. Completa `VITE_SUPABASE_URL` con la URL del proyecto y `VITE_SUPABASE_PUBLISHABLE_KEY` con la clave **Publishable** (`sb_publishable_…`). Reinicia el servidor, ingresa con el correo de tu cuenta de Supabase y pulsa **Enviar enlace**. Para probar en otro dispositivo, solicita el enlace desde la URL pública de la app cuando esté desplegada. [Claves de Supabase](https://supabase.com/docs/guides/getting-started/api-keys)

El servicio de correo incluido de Supabase envía enlaces solo a direcciones que ya pertenecen al equipo de la organización y está limitado a dos envíos por hora. Para admitir usuarios externos, configura un servidor SMTP propio en **Authentication**. [Límites del correo y configuración SMTP](https://supabase.com/docs/guides/auth/auth-smtp)

Para uso personal, entra primero con tu correo y desactiva **Allow new users to sign up** una vez creada tu cuenta. Tu cuenta podrá seguir entrando. Con el registro habilitado y SMTP para destinatarios externos, otra persona puede crear su cuenta con su correo sin alta manual y ver sus propios registros. [Configuración de registro](https://supabase.com/docs/guides/auth/general-configuration)

## Subir a GitHub y publicar en Netlify

1. Descomprime el ZIP del proyecto. Sube el contenido a un repositorio de GitHub con `package-lock.json`, `netlify.toml`, `.gitignore` y `.env.example`. Mantén `.env.local` y las claves de servidor fuera del repositorio. Puedes usar un repositorio público, ya que los registros se guardan en Supabase con acceso por cuenta.
2. En Netlify, elige **Add new project → Import an existing project**, conecta GitHub y selecciona el repositorio. `netlify.toml` configura `npm run build` y la carpeta `dist`. [Vite en Netlify](https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/)
3. Abre **Connect** en Supabase y copia los valores de la URL del proyecto y la clave **Publishable**. Si la pantalla muestra variables `NEXT_PUBLIC_…`, toma únicamente lo que aparece a la derecha de `=`. Ciclo ya incluye el cliente de Supabase. [Ver las claves del proyecto](https://supabase.com/docs/guides/getting-started/api-keys#find-your-keys)
4. En **Environment variables** de Netlify, crea dos variables para el build de producción. Pon la URL del proyecto como valor de `VITE_SUPABASE_URL` y la clave que empieza con `sb_publishable_` como valor de `VITE_SUPABASE_PUBLISHABLE_KEY`. Inicia un despliegue después de guardar ambas variables. [Variables de Netlify](https://docs.netlify.com/build/environment-variables/get-started/)
5. En Supabase, pon el dominio de Netlify como **Site URL** y agrégalo también con `/` final en **Redirect URLs**. Abre el sitio publicado. Si ves **Modo local**, revisa las variables del build. Con las dos variables activas, el sitio muestra **Correo electrónico** y **Enviar enlace**. Entra con tu correo y crea una suscripción de prueba. Accede con el mismo correo en otro navegador para comprobar la sincronización. [Redirecciones de Supabase](https://supabase.com/docs/guides/auth/redirect-urls)

El panel registra manualmente las suscripciones y sus vencimientos. Puedes programar una prueba de un mes calendario y ajustar la fecha al periodo ofrecido por el servicio. Si decides mantenerla tras el vencimiento, edítala como plan de pago y registra su primera renovación. Para los planes de pago recurrente, Ciclo calcula la siguiente fecha automáticamente a partir de la primera renovación. Las alertas se muestran dentro del panel.
