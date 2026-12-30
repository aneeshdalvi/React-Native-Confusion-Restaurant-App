import React, { Component } from 'react';
import { Text, View, ScrollView, StyleSheet, Switch, Button, Modal, Platform, Pressable } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Animatable from 'react-native-animatable';
import * as Calendar from 'expo-calendar';
import * as Notifications from 'expo-notifications';
import { showAlert } from '../shared/alert';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false
    })
});

class ReservationDatePicker extends Component {
    constructor(props) {
        super(props);
        this.state = {
            showPicker: false,
            mode: 'date',
            pendingDate: new Date()
        };
    }

    formatDate(date) {
        const pad = (value) => String(value).padStart(2, '0');
        return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate())
            + ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes());
    }

    openPicker = () => {
        const current = this.props.date ? new Date(Date.parse(this.props.date)) : new Date();
        this.setState({
            showPicker: true,
            mode: Platform.OS === 'ios' ? 'datetime' : 'date',
            pendingDate: Number.isNaN(current.getTime()) ? new Date() : current
        });
    }

    handleChange = (event, selectedDate) => {
        if (event.type === 'dismissed') {
            this.setState({ showPicker: false, mode: 'date' });
            return;
        }

        const nextDate = selectedDate || this.state.pendingDate;

        if (Platform.OS === 'android' && this.state.mode === 'date') {
            this.setState({ pendingDate: nextDate, mode: 'time', showPicker: true });
            return;
        }

        this.setState({ showPicker: Platform.OS === 'ios', pendingDate: nextDate, mode: Platform.OS === 'ios' ? 'datetime' : 'date' });
        this.props.onDateChange(this.formatDate(nextDate));
    }

    render() {
        if (Platform.OS === 'web') {
            const value = this.props.date ? this.props.date.replace(' ', 'T') : '';
            return (
                <input
                    type="datetime-local"
                    value={value}
                    min="2017-01-01T00:00"
                    onChange={(event) => this.props.onDateChange(event.target.value.replace('T', ' '))}
                    style={{ flex: 2, marginRight: 20, height: 36 }}
                />
            );
        }

        return (
            <View style={{flex: 2, marginRight: 20}}>
                <Pressable onPress={this.openPicker} style={styles.dateInput}>
                    <Text>{this.props.date || this.props.placeholder}</Text>
                </Pressable>
                {this.state.showPicker && (
                    <DateTimePicker
                        value={this.state.pendingDate}
                        mode={this.state.mode}
                        minimumDate={new Date('2017-01-01')}
                        onChange={this.handleChange}
                    />
                )}
            </View>
        );
    }
}

class Reservation extends Component {

    constructor(props) {
        super(props);

        this.state = {
            guests: 1,
            smoking: false,
            date: '',
            showModal: false
        }
    }

    toggleModal() {
        this.setState({showModal: !this.state.showModal});
    }

    handleReservation() {
        console.log(JSON.stringify(this.state));
        this.toggleModal();
    }

    resetForm() {
        this.setState({
            guests: 1,
            smoking: false,
            date: '',
            showModal: false
        });
    }

    async obtainNotificationPermission() {
        let permission = await Notifications.getPermissionsAsync();
        if (permission.status !== 'granted') {
            permission = await Notifications.requestPermissionsAsync();
            if (permission.status !== 'granted') {
                showAlert('Permission not granted to show notifications');
            }
        }
        console.log(permission);
        return permission;
    }


    static async obtainCalendarPermission() {
        let permission = await Calendar.getCalendarPermissions();
        if (permission.status !== 'granted') {
          permission = await Calendar.requestCalendarPermissions();
          if (permission.status !== 'granted') {
            showAlert('Permission not granted to access the calendar');
          }
        }
        return permission;
      }

    async presentLocalNotification(date) {
        await this.obtainNotificationPermission();
        await Notifications.scheduleNotificationAsync({
            content: {
                title: 'Your Reservation',
                body: 'Reservation for '+ date + ' requested',
                sound: true,
                color: '#512DA8',
                vibrate: [0, 250, 250, 250]
            },
            trigger: null
        });
    }


    async addReservationToCalendar(date) {
        await Reservation.obtainCalendarPermission();
        const startDate = new Date(Date.parse(date));
        const endDate = new Date(Date.parse(date) + (2 * 60 * 60 * 1000)); // 2 hours

        let calendar;
        if (Platform.OS === 'ios') {
            calendar = Calendar.getDefaultCalendarSync();
        } else {
            const calendars = await Calendar.getCalendars(Calendar.EntityTypes.EVENT);
            calendar = calendars.find((item) => item.allowsModifications && item.isPrimary)
                || calendars.find((item) => item.allowsModifications)
                || calendars[0];
        }

        if (calendar) {
            await calendar.createEvent({
                title: 'Con Fusion Table Reservation',
                location: '121, Clear Water Bay Road, Clear Water Bay, Kowloon, Hong Kong',
                startDate,
                endDate,
                timeZone: 'Asia/Hong_Kong',
            });
        }
        showAlert('Reservation has been added to your calendar');
    }

    handleClick = () => {
        showAlert(
            'Your Reservations OK?',
            'Number of Guests: ' + this.state.guests + '\n' + 'Smoking : ' + this.state.smoking + '\n' + ' Date and Time : ' + this.state.date,
            [
                {
                    text: 'Cancel',
                    onPress: () => {this.resetForm()},
                    style: ' cancel'
                },
                {
                    text: 'OK',
                    onPress: () => {
                        this.presentLocalNotification(this.state.date);
                        this.addReservationToCalendar(this.state.date);
                        this.resetForm();
                    },
                }
            ],
            { cancelable: false }
        );
    }

    render() {
        return(
            <ScrollView>
                <Animatable.View animation="zoomIn" duration={2000} style={styles.formRow}>
                    <Text style={styles.formLabel}>Number of Guests</Text>
                    <Picker
                        style={styles.formItem}
                        selectedValue={this.state.guests}
                        onValueChange={(itemValue, itemIndex) => this.setState({guests: itemValue})}>
                        <Picker.Item label="1" value="1" />
                        <Picker.Item label="2" value="2" />
                        <Picker.Item label="3" value="3" />
                        <Picker.Item label="4" value="4" />
                        <Picker.Item label="5" value="5" />
                        <Picker.Item label="6" value="6" />
                    </Picker>
                </Animatable.View>
                <Animatable.View animation="zoomIn" duration={2000} style={styles.formRow}>
                    <Text style={styles.formLabel}>Smoking/Non-Smoking?</Text>
                    <Switch
                        style={styles.formItem}
                        value={this.state.smoking}
                        trackColor={{ true: '#512DA8', false: '#767577' }}
                        onValueChange={(value) => this.setState({smoking: value})}>
                    </Switch>
                </Animatable.View>
                <Animatable.View animation="zoomIn" duration={2000} style={styles.formRow}>
                    <Text style={styles.formLabel}>Date and Time</Text>
                    <ReservationDatePicker
                        date={this.state.date}
                        placeholder="select date and Time"
                        onDateChange={(date) => {this.setState({date: date})}}
                    />
                </Animatable.View>
                <Animatable.View animation="zoomIn" duration={2000} style={styles.formRow}>
                    <Button
                        onPress={this.handleClick}
                        title="Reserve"
                        color="#512DA8"
                        accessibilityLabel="Learn more about this purple button"
                        />
                </Animatable.View>
            </ScrollView>
        );
    }

};



const styles = StyleSheet.create({
    formRow: {
      alignItems: 'center',
      justifyContent: 'center',
      flex: 1,
      flexDirection: 'row',
      margin: 20
    },
    formLabel: {
        fontSize: 18,
        flex: 2
    },
    formItem: {
        flex: 1
    },
    dateInput: {
        marginLeft: 0,
        borderWidth: 1,
        borderColor: '#ccc',
        padding: 8,
        minHeight: 36,
        justifyContent: 'center'
    },
    modal: {
       justifyContent: 'center',
       margin: 20
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        backgroundColor: '#512DA8',
        textAlign: 'center',
        color: 'white',
        marginBottom: 20
    },
    modalText: {
        fontSize: 18,
        margin: 10
    }
});

export default Reservation;
