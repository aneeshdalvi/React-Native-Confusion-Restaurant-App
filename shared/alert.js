import { Alert, Platform } from 'react-native';

const isCancelButton = (button) => button && typeof button.style === 'string' && button.style.trim() === 'cancel';

export function showAlert(title, message, buttons, options) {
    if (Platform.OS !== 'web') {
        Alert.alert(title, message, buttons, options);
        return;
    }

    const text = [title, message].filter(Boolean).join('\n\n');

    if (!buttons || buttons.length === 0) {
        window.alert(text);
        return;
    }

    if (buttons.length === 1) {
        window.alert(text);
        if (buttons[0].onPress) {
            buttons[0].onPress();
        }
        return;
    }

    const cancelButton = buttons.find(isCancelButton);
    const confirmButton = buttons.find((button) => button !== cancelButton) || buttons[buttons.length - 1];

    if (window.confirm(text)) {
        if (confirmButton && confirmButton.onPress) {
            confirmButton.onPress();
        }
    } else if (cancelButton && cancelButton.onPress) {
        cancelButton.onPress();
    }
}
