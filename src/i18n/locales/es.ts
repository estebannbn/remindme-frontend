export const es = {
  common: {
    close: 'Cerrar',
    back: 'Volver',
  },
  turnstile: {
    errors: {
      missingSiteKey: 'Falta configurar VITE_TURNSTILE_SITE_KEY en el archivo .env.',
      loadFailed:
        'No se pudo cargar la verificación de seguridad. Recarga la página e inténtalo de nuevo.',
      required: 'Completa la verificación de seguridad antes de continuar.',
      verificationFailed:
        'La verificación de seguridad falló o expiró. Inténtalo de nuevo.',
    },
  },
  nav: {
    ariaLabel: 'Navegación principal',
    brand: 'RemindMe',
    languageLabel: 'Idioma',
    checkingSession: 'Comprobando sesión…',
    login: 'Ingresar',
    logout: 'Cerrar sesión',
  },
  home: {
    welcome: 'Bienvenido a RemindMe! Tu app web de recordatorios',
    quickReminder: 'Crear recordatorio rápido',
    manageCollections: 'Gestionar colecciones',
    loginPrompt:
      'o <loginButton>inicia sesión</loginButton> para gestionar colecciones de recordatorios',
    quickReminderCreated: 'Recordatorio rápido creado para {{email}}.',
  },
  quickReminder: {
    title: 'Recordatorio Rápido',
    fields: {
      titleLabel: 'Título',
      titlePlaceholder: 'Título del recordatorio',
      fetchingTitle: 'Obteniendo título de la página…',
      contentLabel: 'Link o mensaje',
      contentPlaceholder: 'Ingrese un link o mensaje para tu recordatorio',
      emailLabel: 'Email destino',
      emailPlaceholder: 'Email destino',
      scheduledAtLabel: 'Fecha y hora',
    },
    actions: {
      cancel: 'Cancelar',
      submit: 'Enviar',
      submitting: 'Enviando…',
    },
    errors: {
      titleRequired: 'Ingresa un título para tu recordatorio.',
      contentRequired: 'Ingresa un link o mensaje para tu recordatorio.',
      emailRequired: 'Ingresa un email de destino válido.',
      scheduledAtRequired: 'Selecciona una fecha y hora válida.',
      scheduledAtInPast: 'La fecha y hora no pueden ser anteriores a ahora mismo.',
      invalidInput:
        'Revisa el título, el contenido, el email de destino y la fecha y hora ingresados.',
      requestFailed:
        'No se pudo crear el recordatorio rápido. El servidor respondió con HTTP {{status}}.',
      invalidResponse:
        'El servidor devolvió el recordatorio con un formato inválido.',
      unexpected: 'Ocurrió un error inesperado al crear el recordatorio.',
    },
  },
  standardReminder: {
    title: 'Añadir recordatorio',
    fields: {
      titleLabel: 'Título',
      titlePlaceholder: 'Título del recordatorio',
      fetchingTitle: 'Obteniendo título de la página…',
      contentLabel: 'Link o mensaje',
      contentPlaceholder: 'Ingrese un link o mensaje para tu recordatorio',
    },
    actions: {
      cancel: 'Cancelar',
      submit: 'Añadir',
      submitting: 'Añadiendo…',
    },
    errors: {
      titleRequired: 'Ingresa un título para tu recordatorio.',
      contentRequired: 'Ingresa un link o mensaje para tu recordatorio.',
      requestFailed:
        'No se pudo crear el recordatorio. El servidor respondió con HTTP {{status}}.',
      invalidResponse: 'El servidor devolvió el recordatorio con un formato inválido.',
      unexpected: 'Ocurrió un error inesperado al crear el recordatorio.',
    },
  },
  auth: {
    fields: {
      email: 'Email',
      password: 'Contraseña',
      passwordMinHint: 'Mínimo 8 caracteres.',
    },
    login: {
      title: 'Iniciar sesión',
      subtitle: 'Accede a tu cuenta de RemindMe.',
      submit: 'Iniciar sesión',
      submitting: 'Ingresando…',
      noAccount: '¿No tienes cuenta?',
      switchToRegister: 'Registrarse',
    },
    register: {
      title: 'Registrarse',
      subtitle: 'Crea tu cuenta de RemindMe.',
      submit: 'Registrarse',
      submitting: 'Registrando…',
      hasAccount: '¿Ya tienes cuenta?',
      switchToLogin: 'Iniciar sesión',
      confirmationSent:
        'Te enviamos un email a {{email}} con un link para confirmar tu registro antes de iniciar sesión.',
    },
    actions: {
      checkSession: 'comprobar la sesión',
      register: 'completar el registro',
      login: 'iniciar sesión',
    },
    errors: {
      missingApiUrl: 'Falta configurar VITE_API_URL en el archivo .env.',
      invalidCredentials: 'El email o la contraseña no son correctos.',
      emailNotConfirmed:
        'Debes confirmar tu cuenta desde el email de verificación antes de iniciar sesión.',
      emailAlreadyRegistered: 'Ya existe una cuenta registrada con ese email.',
      invalidRegistrationInput:
        'Revisa que el email sea válido y la contraseña tenga al menos 8 caracteres.',
      requestFailed:
        'No se pudo {{action}}. El servidor respondió con HTTP {{status}}.',
      invalidUserPayload:
        'El servidor devolvió datos de usuario con un formato inválido.',
      logoutFailed:
        'No se pudo cerrar sesión. El servidor respondió con HTTP {{status}}.',
      sessionCheckFallback: 'No se pudo comprobar la sesión.',
      unexpected: 'Ocurrió un error inesperado.',
    },
  },
  collections: {
    title: 'Mis colecciones',
    create: 'Crear colección',
    createForm: {
      title: 'Crear colección',
      fields: {
        titleLabel: 'Título',
        descriptionLabel: 'Descripción (opcional)',
        scheduledAtLabel: 'Fecha y hora',
      },
      actions: {
        cancel: 'Cancelar',
        submit: 'Crear',
        submitting: 'Creando…',
      },
      created: 'Colección creada correctamente.',
      errors: {
        titleRequired: 'Ingresa un título para la colección.',
        scheduledAtRequired: 'Selecciona una fecha y hora válida.',
        scheduledAtInPast: 'La fecha y hora no pueden ser anteriores a ahora mismo.',
        alreadyExists: 'Ya existe una colección con ese título.',
        invalidInput: 'Revisa el título y la fecha y hora ingresados.',
        requestFailed:
          'No se pudo crear la colección. El servidor respondió con HTTP {{status}}.',
        invalidResponse: 'El servidor devolvió la colección con un formato inválido.',
        unexpected: 'Ocurrió un error inesperado al crear la colección.',
      },
    },
    sortByLabel: 'Ordenar por:',
    sortNewest: 'Más recientes primero',
    sortOldest: 'Más antiguas primero',
    filterLabel: 'Filtrar:',
    filterPlaceholder: 'Buscar por título…',
    loading: 'Cargando colecciones…',
    empty: 'Todavía no creaste ninguna colección.',
    emptyFiltered: 'No hay colecciones que coincidan con el filtro.',
    scheduledAtFormat: '{{date}} a las {{time}} hs',
    detail: {
      backToList: 'Volver a mis colecciones',
      scheduledAtLabel: 'Fecha programada:',
      createdAtLabel: 'Creada el:',
      noDescription: 'Sin descripción.',
      remindersHeading: 'Recordatorios',
      loadingReminders: 'Cargando recordatorios…',
      noReminders: 'Esta colección todavía no tiene recordatorios.',
      addReminder: 'Añadir',
      reminderAdded: 'Recordatorio añadido a la colección.',
      deleteReminder: 'Eliminar',
      deletingReminder: 'Eliminando…',
    },
    errors: {
      unauthorized: 'Tu sesión expiró. Vuelve a iniciar sesión para ver tus colecciones.',
      loadFailed:
        'No se pudieron cargar las colecciones. El servidor respondió con HTTP {{status}}.',
      collectionLoadFailed:
        'No se pudo cargar la colección. El servidor respondió con HTTP {{status}}.',
      invalidResponse:
        'El servidor devolvió las colecciones con un formato inválido.',
      remindersLoadFailed:
        'No se pudieron cargar los recordatorios. El servidor respondió con HTTP {{status}}.',
      reminderDeleteFailed:
        'No se pudo eliminar el recordatorio. El servidor respondió con HTTP {{status}}.',
      invalidRemindersResponse:
        'El servidor devolvió los recordatorios con un formato inválido.',
      unexpected: 'Ocurrió un error inesperado al cargar las colecciones.',
    },
  },
} as const

type DeepStringRecord<T> = {
  [K in keyof T]: T[K] extends string ? string : DeepStringRecord<T[K]>
}

export type Translations = DeepStringRecord<typeof es>
