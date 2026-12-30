import React, { Component } from 'react';
import Menu from './MenuComponent';
import Dishdetail from './DishdetailComponent';
import Home from './HomeComponent';
import About from './AboutComponent';
import Contact from './ContactComponent';
import { View, Platform, Text, Image, StyleSheet, ToastAndroid, StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator, DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';
import { Icon } from '@rneui/themed';
import { connect } from 'react-redux';
import NetInfo from '@react-native-community/netinfo';
import { fetchDishes, fetchComments, fetchPromos, fetchLeaders } from '../redux/ActionCreators';
import Reservation from './ReservationComponent';
import Favorites from './FavoriteComponent';
import Login from './LoginComponent';

const Stack = createStackNavigator();
const Drawer = createDrawerNavigator();

const mapStateToProps = state => {
  return {
    dishes: state.dishes,
    comments: state.comments,
    promotions: state.promotions,
    leaders: state.leaders
  }
}

const mapDispatchToProps = dispatch => ({
    fetchDishes: () => dispatch(fetchDishes()),
    fetchComments: () => dispatch(fetchComments()),
    fetchPromos: () => dispatch(fetchPromos()),
    fetchLeaders: () => dispatch(fetchLeaders()),
})

const stackScreenOptions = {
    headerStyle: {
        backgroundColor: "#512DA8"
    },
    headerTintColor: '#fff',
    headerTitleStyle: {
        color: "#fff"
    }
};

const menuHeaderLeft = (navigation) => (
    <Icon name="menu" size={24}
        color='white'
        onPress={ () => navigation.toggleDrawer() } />
);

const MenuNavigator = () => (
    <Stack.Navigator initialRouteName="Menu" screenOptions={stackScreenOptions}>
        <Stack.Screen
            name="Menu"
            component={Menu}
            options={({ navigation }) => ({
                title: 'Menu',
                headerLeft: () => menuHeaderLeft(navigation)
            })}
        />
        <Stack.Screen
            name="Dishdetail"
            component={Dishdetail}
            options={{ title: 'Dish Details' }}
        />
    </Stack.Navigator>
);

const CustomDrawerContentComponent = (props) => (
  <DrawerContentScrollView {...props}>
    <View style={styles.drawerHeader}>
      <View style={{flex:1}}>
        <Image source={require('./images/logo.png')} style={styles.drawerImage} />
      </View>
      <View style={{flex: 2}}>
        <Text style={styles.drawerHeaderText}>Ristorante Con Fusion</Text>
      </View>
    </View>
    <DrawerItemList {...props} />
  </DrawerContentScrollView>
);

const ReservationNavigator = () => (
    <Stack.Navigator screenOptions={({ navigation }) => ({
        ...stackScreenOptions,
        headerLeft: () => menuHeaderLeft(navigation)
    })}>
        <Stack.Screen
            name="Reservation"
            component={Reservation}
            options={{ title: 'Reserve Table' }}
        />
    </Stack.Navigator>
);

const FavoritesNavigator = () => (
    <Stack.Navigator screenOptions={({ navigation }) => ({
        ...stackScreenOptions,
        headerLeft: () => menuHeaderLeft(navigation)
    })}>
        <Stack.Screen
            name="Favorites"
            component={Favorites}
            options={{ title: 'My Favorites' }}
        />
        <Stack.Screen
            name="Dishdetail"
            component={Dishdetail}
            options={{ title: 'Dish Details' }}
        />
    </Stack.Navigator>
);

const HomeNavigator = () => (
    <Stack.Navigator screenOptions={({ navigation }) => ({
        ...stackScreenOptions,
        headerLeft: () => menuHeaderLeft(navigation)
    })}>
        <Stack.Screen
            name="Home"
            component={Home}
            options={{ title: 'Home' }}
        />
    </Stack.Navigator>
);

const ContactNavigator = () => (
    <Stack.Navigator screenOptions={({ navigation }) => ({
        ...stackScreenOptions,
        headerLeft: () => menuHeaderLeft(navigation)
    })}>
        <Stack.Screen
            name="Contact"
            component={Contact}
            options={{ title: 'Contact Us' }}
        />
    </Stack.Navigator>
);

const AboutNavigator = () => (
    <Stack.Navigator screenOptions={({ navigation }) => ({
        ...stackScreenOptions,
        headerLeft: () => menuHeaderLeft(navigation)
    })}>
        <Stack.Screen
            name="About"
            component={About}
            options={{ title: 'About Us' }}
        />
    </Stack.Navigator>
);

const LoginNavigator = () => (
    <Stack.Navigator screenOptions={({ navigation }) => ({
        ...stackScreenOptions,
        title: 'Login',
        headerLeft: () => menuHeaderLeft(navigation)
    })}>
        <Stack.Screen
            name="Login"
            component={Login}
            options={{ title: 'Login' }}
        />
    </Stack.Navigator>
);

const drawerIcon = (name, tintColor) => (
    <Icon
        name={name}
        type='font-awesome'
        size={24}
        color={tintColor}
    />
);

const MainNavigator = () => (
    <Drawer.Navigator
        initialRouteName="Home"
        drawerContent={(props) => <CustomDrawerContentComponent {...props} />}
        screenOptions={{
            headerShown: false,
            drawerStyle: {
                backgroundColor: '#D1C4E9'
            }
        }}
    >
        <Drawer.Screen
            name="Login"
            component={LoginNavigator}
            options={{
                title: 'Login',
                drawerLabel: 'Login',
                drawerIcon: ({ color }) => drawerIcon('sign-in', color)
            }}
        />
        <Drawer.Screen
            name="Home"
            component={HomeNavigator}
            options={{
                title: 'Home',
                drawerLabel: 'Home',
                drawerIcon: ({ color }) => drawerIcon('home', color)
            }}
        />
        <Drawer.Screen
            name="Menu"
            component={MenuNavigator}
            options={{
                title: 'Menu',
                drawerLabel: 'Menu',
                drawerIcon: ({ color }) => drawerIcon('home', color)
            }}
        />
        <Drawer.Screen
            name="Contact"
            component={ContactNavigator}
            options={{
                title: 'Contact Us',
                drawerLabel: 'Contact Us',
                drawerIcon: ({ color }) => drawerIcon('home', color)
            }}
        />
        <Drawer.Screen
            name="About"
            component={AboutNavigator}
            options={{
                title: 'About Us',
                drawerLabel: 'About Us',
                drawerIcon: ({ color }) => drawerIcon('home', color)
            }}
        />
        <Drawer.Screen
            name="Reservation"
            component={ReservationNavigator}
            options={{
                title: 'Reserve Table',
                drawerLabel: 'Reserve Table',
                drawerIcon: ({ color }) => drawerIcon('cutlery', color)
            }}
        />
        <Drawer.Screen
            name="Favorites"
            component={FavoritesNavigator}
            options={{
                title: 'My Favorites',
                drawerLabel: 'My Favorites',
                drawerIcon: ({ color }) => drawerIcon('heart', color)
            }}
        />
    </Drawer.Navigator>
);

class Main extends Component {

  componentDidMount() {
    this.props.fetchDishes();
    this.props.fetchComments();
    this.props.fetchPromos();
    this.props.fetchLeaders();

    NetInfo.fetch()
        .then((connectionInfo) => {
            if (Platform.OS === 'android') {
                ToastAndroid.show('Initial Network Connectivity Type: '
                    + connectionInfo.type + ', effectiveType: ' + (connectionInfo.details && connectionInfo.details.cellularGeneration),
                    ToastAndroid.LONG)
            }
        });

    this.netInfoUnsubscribe = NetInfo.addEventListener(this.handleConnectivityChange);
  }

  componentWillUnmount() {
    if (this.netInfoUnsubscribe) {
        this.netInfoUnsubscribe();
    }
  }

  handleConnectivityChange = (connectionInfo) => {
    if (Platform.OS !== 'android') {
      return;
    }
    switch (connectionInfo.type) {
      case 'none':
        ToastAndroid.show('You are now offline!', ToastAndroid.LONG);
        break;
      case 'wifi':
        ToastAndroid.show('You are now connected to WiFi!', ToastAndroid.LONG);
        break;
      case 'cellular':
        ToastAndroid.show('You are now connected to Cellular!', ToastAndroid.LONG);
        break;
      case 'unknown':
        ToastAndroid.show('You now have unknown connection!', ToastAndroid.LONG);
        break;
      default:
        break;
    }
  }

  render() {
    const androidStatusBar = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0;

    return (
        <View style={{flex:1, paddingTop: androidStatusBar }}>
             <NavigationContainer>
                <MainNavigator />
             </NavigationContainer>
        </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  drawerHeader: {
    backgroundColor: '#512DA8',
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row'
  },
  drawerHeaderText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold'
  },
  drawerImage: {
    margin: 10,
    width: 80,
    height: 60
  }
});

export default connect(mapStateToProps, mapDispatchToProps)(Main);
