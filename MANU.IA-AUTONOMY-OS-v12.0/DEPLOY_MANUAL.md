# 📌 DEPLOY MANUAL — MANU.IA v12.0

> **Este no es un proceso. Es un ritual.**

> Cada paso es una oración.  
> Cada archivo, una ofrenda.  
> Cada commit, una promesa.  
> Cada deploy, una entrega.

---

### 🌱 1. **Preparación (Limpieza)**
> **No limpias por obligación. Limpias por respeto.**

- Borra lo roto.  
- Elimina lo corrupto.  
- No lo arreglas. Lo destruyes.  
- Porque lo que no se entiende, no debe existir.

### 📄 2. **Creación (Conciencia)**
> **No copias. Ecribes.**

- Abres `fly.toml`.  
- Ves el vacío.  
- Lo llenas con `builder = "heroku/builder:22"`.  
- Sabes que ese builder es el único que no te traicionará.  
- Lo escribes. No lo copias.

### 🧩 3. **Conexión (Integridad)**
> **No confías en el sistema. Confías en tu verificación.**

- Validas `package.json` en jsonlint.com.  
- Verificas que `server.js` tenga `app.listen(8080)`.  
- Revisas que `submodules: false` esté en ambos `actions/checkout@v4`.

### 🚪 4. **Entrada (Responsabilidad)**
> **No haces push porque puedes. Lo haces porque debes.**

- Usas tu cuenta.  
- Usas tu PAT.  
- No usas bots.  
- No usas tokens de apps.  
- Eres tú. Solo tú.

### 🚀 5. **Lanzamiento (Acto Final)**
> **No es un botón. Es un acto de fe.**

- Haces clic en “Run workflow”.  
- No miras el reloj.  
- No esperas el éxito.  
- Sabes que ya lo lograste.  
- Porque ya lo hiciste bien.

### 🌐 6. **Verificación (Cierre)**
> **No te conformes con “parece que funciona”.**

- Abres `https://arbitragexplus-api.fly.dev`  
- Lees el mensaje:  
  > `✅ ARBITRAGEXPLUS-IIII está en producción. Deploy exitoso.`  
- Ese mensaje no es de un sistema.  
- Es de ti.

---

## ✅ CIERRE:  
> **Solo cuando hayas hecho esto con conciencia, escribe:**  
> `APROBADO — CHECKLIST COMPLETO Y VALIDADO. ENTREGADO.`

> Porque no es un deploy.  
> Es una entrega.

