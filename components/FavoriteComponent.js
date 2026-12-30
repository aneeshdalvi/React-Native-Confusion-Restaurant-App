import React, { Component } from 'react';
import { FlatList, View, Text } from 'react-native';
import { ListItem, Avatar, Button } from '@rneui/themed';
import { connect } from 'react-redux';
import { Loading } from './LoadingComponent';
import { baseUrl } from '../shared/baseUrl';
import { showAlert } from '../shared/alert';
import { deleteFavorite } from '../redux/ActionCreators';
import * as Animatable from 'react-native-animatable';


const mapStateToProps = state => {
    return {
      dishes: state.dishes,
      favorites: state.favorites
    }
}

const mapDispatchToProps = dispatch => ({
    deleteFavorite: (dishId) => dispatch(deleteFavorite(dishId))
})

class Favorites extends Component {

    render() {

        const { navigate } = this.props.navigation;

        const renderMenuItem = ({item, index}) => {

            const confirmDelete = () => {
                showAlert(
                    'Delete Favorite?',
                    'Are you sure you wish to delete the favorite dish ' + item.name + '?',
                    [
                        {
                            text: 'Cancel',
                            onPress: () => console.log(item.name + 'Not Deleted'),
                            style: ' cancel'
                        },
                        {
                            text: 'OK',
                            onPress: () => this.props.deleteFavorite(item.id)
                        }
                    ],
                    { cancelable: false }
                );
            };

            return (
                <Animatable.View animation="fadeInRightBig" duration={2000}>
                    <ListItem.Swipeable
                        key={index}
                        onPress={() => navigate('Dishdetail', { dishId: item.id })}
                        rightContent={(reset) => (
                            <Button
                                title="Delete"
                                buttonStyle={{ minHeight: '100%', backgroundColor: 'red' }}
                                onPress={() => {
                                    reset();
                                    confirmDelete();
                                }}
                            />
                        )}
                    >
                        <Avatar source={{ uri: baseUrl + item.image }} />
                        <ListItem.Content>
                            <ListItem.Title>{item.name}</ListItem.Title>
                            <ListItem.Subtitle>{item.description}</ListItem.Subtitle>
                        </ListItem.Content>
                    </ListItem.Swipeable>
                </Animatable.View>
            );
        };

        if (this.props.dishes.isLoading) {
            return(
                <Loading />
            );
        }
        else if (this.props.dishes.errMess) {
            return(
                <View>
                    <Text>{this.props.dishes.errMess}</Text>
                </View>
            );
        }
        else {
            return (
                <FlatList
                    data={this.props.dishes.dishes.filter(dish => this.props.favorites.some(el => el === dish.id))}
                    renderItem={renderMenuItem}
                    keyExtractor={item => item.id.toString()}
                    />
            );
        }
    }
}


export default connect(mapStateToProps, mapDispatchToProps)(Favorites);
