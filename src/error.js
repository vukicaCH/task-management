import ToastEventBus from 'primevue/toasteventbus';

// poruka iz axios greške, sa razumnim podrazumevanim tekstom
export const messageFromError = (error) => {

    if(!(error instanceof Error)){
        return error;
    }

    if (!error.response) return 'Network error. Check your connection.'

    const { status, data } = error.response

    if (data?.message) return data.message
    if (status >= 500) return 'Server error. Please try again.'
    if (status === 403) return 'You don\'t have permission to do that.'
    if (status === 404) return 'Not found.'

    return 'Something went wrong.'
}

export const showError = (error) => {

    const msgFromError = messageFromError(error);

    ToastEventBus.emit('add', {
        severity: 'error',
        summary: 'Error',
        detail: msgFromError,
        life: 5000
    })
}
