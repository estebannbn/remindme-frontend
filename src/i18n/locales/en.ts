import type { Translations } from './es'

export const en: Translations = {
  common: {
    close: 'Close',
    back: 'Back',
  },
  turnstile: {
    errors: {
      missingSiteKey: 'VITE_TURNSTILE_SITE_KEY is not configured in the .env file.',
      loadFailed:
        'Could not load the security check. Reload the page and try again.',
      required: 'Please complete the security check before continuing.',
      verificationFailed:
        'Security verification failed or expired. Please try again.',
    },
  },
  nav: {
    ariaLabel: 'Main navigation',
    brand: 'RemindMe',
    languageLabel: 'Language',
    checkingSession: 'Checking session…',
    login: 'Sign in',
    logout: 'Sign out',
  },
  home: {
    welcome: 'Welcome to RemindMe! Your reminders web app',
    quickReminder: 'Create quick reminder',
    manageCollections: 'Manage collections',
    loginPrompt:
      'or <loginButton>sign in</loginButton> to manage reminder collections',
    quickReminderCreated: 'Quick reminder created for {{email}}.',
  },
  quickReminder: {
    title: 'Quick Reminder',
    fields: {
      titleLabel: 'Title',
      titlePlaceholder: 'Reminder title',
      fetchingTitle: 'Fetching page title…',
      contentLabel: 'Link or message',
      contentPlaceholder: 'Enter a link or message for your reminder',
      emailLabel: 'Destination email',
      emailPlaceholder: 'Destination email',
      scheduledAtLabel: 'Date and time',
    },
    actions: {
      cancel: 'Cancel',
      submit: 'Send',
      submitting: 'Sending…',
    },
    errors: {
      titleRequired: 'Enter a title for your reminder.',
      contentRequired: 'Enter a link or message for your reminder.',
      emailRequired: 'Enter a valid destination email.',
      scheduledAtRequired: 'Select a valid date and time.',
      scheduledAtInPast: 'Date and time cannot be earlier than right now.',
      invalidInput:
        'Check the title, message, destination email, and date and time.',
      requestFailed:
        'Could not create the quick reminder. The server responded with HTTP {{status}}.',
      invalidResponse:
        'The server returned the reminder in an invalid format.',
      unexpected: 'An unexpected error occurred while creating the reminder.',
    },
  },
  standardReminder: {
    title: 'Add reminder',
    fields: {
      titleLabel: 'Title',
      titlePlaceholder: 'Reminder title',
      fetchingTitle: 'Fetching page title…',
      contentLabel: 'Link or message',
      contentPlaceholder: 'Enter a link or message for your reminder',
    },
    actions: {
      cancel: 'Cancel',
      submit: 'Add',
      submitting: 'Adding…',
    },
    errors: {
      titleRequired: 'Enter a title for your reminder.',
      contentRequired: 'Enter a link or message for your reminder.',
      requestFailed:
        'Could not create the reminder. The server responded with HTTP {{status}}.',
      invalidResponse: 'The server returned the reminder in an invalid format.',
      unexpected: 'An unexpected error occurred while creating the reminder.',
    },
  },
  auth: {
    fields: {
      email: 'Email',
      password: 'Password',
      passwordMinHint: 'At least 8 characters.',
    },
    login: {
      title: 'Sign in',
      subtitle: 'Access your RemindMe account.',
      submit: 'Sign in',
      submitting: 'Signing in…',
      noAccount: "Don't have an account?",
      switchToRegister: 'Sign up',
    },
    register: {
      title: 'Sign up',
      subtitle: 'Create your RemindMe account.',
      submit: 'Sign up',
      submitting: 'Signing up…',
      hasAccount: 'Already have an account?',
      switchToLogin: 'Sign in',
      confirmationSent:
        'We sent an email to {{email}} with a link to confirm your registration before signing in.',
    },
    actions: {
      checkSession: 'check the session',
      register: 'complete registration',
      login: 'sign in',
    },
    errors: {
      missingApiUrl: 'VITE_API_URL is not configured in the .env file.',
      invalidCredentials: 'Incorrect email or password.',
      emailNotConfirmed:
        'You must confirm your account from the verification email before signing in.',
      emailAlreadyRegistered: 'An account with that email already exists.',
      invalidRegistrationInput:
        'Make sure the email is valid and the password has at least 8 characters.',
      requestFailed:
        'Could not {{action}}. The server responded with HTTP {{status}}.',
      invalidUserPayload:
        'The server returned user data in an invalid format.',
      logoutFailed:
        'Could not sign out. The server responded with HTTP {{status}}.',
      sessionCheckFallback: 'Could not check the session.',
      unexpected: 'An unexpected error occurred.',
    },
  },
  collections: {
    title: 'My collections',
    create: 'Create collection',
    createForm: {
      title: 'Create collection',
      fields: {
        titleLabel: 'Title',
        descriptionLabel: 'Description (optional)',
        scheduledAtLabel: 'Date and time',
      },
      actions: {
        cancel: 'Cancel',
        submit: 'Create',
        submitting: 'Creating…',
      },
      created: 'Collection created successfully.',
      errors: {
        titleRequired: 'Enter a title for the collection.',
        scheduledAtRequired: 'Select a valid date and time.',
        scheduledAtInPast: 'Date and time cannot be earlier than right now.',
        alreadyExists: 'A collection with that title already exists.',
        invalidInput: 'Check the title and date and time.',
        requestFailed:
          'Could not create the collection. The server responded with HTTP {{status}}.',
        invalidResponse: 'The server returned the collection in an invalid format.',
        unexpected: 'An unexpected error occurred while creating the collection.',
      },
    },
    sortByLabel: 'Sort by:',
    sortNewest: 'Newest first',
    sortOldest: 'Oldest first',
    filterLabel: 'Filter:',
    filterPlaceholder: 'Search by title…',
    loading: 'Loading collections…',
    empty: "You haven't created any collections yet.",
    emptyFiltered: 'No collections match your filter.',
    scheduledAtFormat: '{{date}} at {{time}}',
    detail: {
      backToList: 'Back to my collections',
      scheduledAtLabel: 'Scheduled for:',
      createdAtLabel: 'Created on:',
      noDescription: 'No description.',
      remindersHeading: 'Reminders',
      loadingReminders: 'Loading reminders…',
      noReminders: 'This collection has no reminders yet.',
      addReminder: 'Add',
      reminderAdded: 'Reminder added to the collection.',
      deleteReminder: 'Delete',
      deletingReminder: 'Deleting…',
    },
    errors: {
      unauthorized: 'Your session expired. Sign in again to view your collections.',
      loadFailed:
        'Could not load collections. The server responded with HTTP {{status}}.',
      collectionLoadFailed:
        'Could not load the collection. The server responded with HTTP {{status}}.',
      invalidResponse:
        'The server returned collections in an invalid format.',
      remindersLoadFailed:
        'Could not load reminders. The server responded with HTTP {{status}}.',
      reminderDeleteFailed:
        'Could not delete the reminder. The server responded with HTTP {{status}}.',
      invalidRemindersResponse:
        'The server returned reminders in an invalid format.',
      unexpected: 'An unexpected error occurred while loading collections.',
    },
  },
}
