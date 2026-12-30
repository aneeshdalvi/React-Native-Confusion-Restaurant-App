import {createStore, applyMiddleware} from 'redux';
import { thunk } from 'redux-thunk';
import logger from 'redux-logger';
import { dishes } from './dishes';
import { comments } from './comments';
import { promotions } from './promotions';
import { leaders } from './leaders';
import { favorites } from './favorites';
import { persistStore, persistCombineReducers } from 'redux-persist';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import webStorage from 'redux-persist/lib/storage';

const storage = Platform.OS === 'web' ? webStorage : AsyncStorage;

export const ConfigureStore = () => {

    const config = {
        key: 'root',
        storage,
        // Server data is refetched on every launch, so only the user's own data is saved.
        whitelist: ['favorites'],
        debug: true
    }

    const store = createStore(
        persistCombineReducers(config, {
            dishes,
            comments,
            promotions,
            leaders,
            favorites
        }),
        applyMiddleware(thunk, logger)
    );

    const persistor = persistStore(store)

    return { persistor, store };
}
