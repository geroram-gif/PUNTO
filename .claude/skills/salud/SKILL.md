---
name: salud
description: Control de salud de PUNTO. en producción, solo lectura. Revisa Supabase, ingreso por mail, CI, versión publicada y web pública. Usar cuando preguntan si la app anda, cómo viene, o cuando alguien no puede entrar o ve un error.
---

# Control de salud

Solo lectura. Proyecto de Supabase: `bezvdhotasglcvayibfg`. Lo que no puedas mirar por falta de herramienta va como «sin verificar», nunca como «bien».

## Qué mirar

1. **Base activa.** Estado del proyecto: tiene que ser `ACTIVE_HEALTHY`. Está en el plan gratuito, que pausa proyectos con poca actividad durante 7 días.
2. **Uso.** Solo cuentas y fechas:
   ```sql
   select
     (select count(*) from auth.users) as cuentas,
     (select count(*) from auth.users where created_at > now() - interval '7 days') as cuentas_7d,
     (select count(*) from auth.users where last_sign_in_at is null
        and created_at < now() - interval '1 hour') as nunca_entraron,
     (select count(*) from public.groups) as grupos,
     (select count(*) from public.matches) as partidos,
     (select count(*) from public.matches where created_at > now() - interval '7 days') as partidos_7d,
     (select max(created_at) from public.matches) as ultimo_partido,
     (select pg_size_pretty(pg_database_size(current_database()))) as tamano;
   ```
   `nunca_entraron` mayor que cero sugiere que los códigos no están llegando.
3. **Errores de las últimas 24 horas** en los registros de Supabase (ClickHouse). La consulta devuelve categorías y cantidades, nunca el texto: los mensajes pueden traer mails o direcciones IP.
   ```sql
   select source,
     multiIf(
       source = 'postgres_logs', log_attributes['parsed.error_severity'],
       source = 'edge_logs', concat('http ', log_attributes['response.status_code'],
         if(event_message like '%/admin/v1/%', ' panel', ' app')),
       event_message like '%over_email_send_rate_limit%', 'tope de mails',
       event_message like '%not_authorized%', 'mail no autorizado',
       'error 5xx de ingreso') as categoria,
     count(*) as n, max(timestamp) as ultimo
   from logs
   where timestamp > now() - interval 24 hour and (
     (source = 'postgres_logs' and log_attributes['parsed.error_severity'] in ('ERROR', 'FATAL'))
     or (source = 'auth_logs' and (event_message like '%over_email_send_rate_limit%'
       or event_message like '%not_authorized%' or event_message like '%"status":5%'))
     or (source = 'edge_logs' and toInt32OrZero(log_attributes['response.status_code']) >= 400))
   group by source, categoria order by n desc limit 15
   ```
   «tope de mails» o «mail no autorizado» es grave: hay gente que no puede entrar. «panel» es ruido de Supabase, no de la app. Para una falla de otro día, cambiá el intervalo en la consulta y en la herramienta.
4. **Avisos de seguridad y rendimiento** de Supabase, contra la lista de abajo.
5. **CI:** último resultado en `main` (`gh run list --branch main --limit 3`).
6. **Publicación:** la app en el App Store de Argentina (`https://itunes.apple.com/lookup?id=6845644078&country=ar`; `resultCount` 0 es que todavía no está), y el último envío en `eas update:list --branch production --limit 1 --non-interactive`.
7. **Web pública:** `https://geroram-gif.github.io/PUNTO/privacidad.html` y `soporte.html` responden 200. Apple las exige.

## Avisos conocidos y aceptados

- `group_invites` y `join_requests` con RLS y sin políticas: a propósito, se leen solo por RPC.
- 20 funciones `SECURITY DEFINER` disponibles para usuarios con sesión: es el diseño (`docs/supabase.md`) y tiene tests. **Si el número cambia, revisá cuál es la nueva.**
- Protección de contraseñas filtradas apagada: las cuentas comunes no usan contraseña.

## Informe

Una línea arriba: **todo bien**, **atención** o **hay un problema**. Después, solo lo que se sale de lo normal: qué pasa, a quién afecta y qué conviene hacer. Al final, lo que quedó sin verificar. Si hay que corregir algo, proponelo y esperá: eso ya es una `tarea`.
