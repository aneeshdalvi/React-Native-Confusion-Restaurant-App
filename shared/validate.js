// Checks the shape of backend responses before they reach the store.

const isString = (value) => typeof value === 'string';
const isInteger = (value) => Number.isInteger(value);
const isNumber = (value) => Number.isFinite(value);
const isDate = (value) => isString(value) && !Number.isNaN(Date.parse(value));

const listValidator = (name, shape) => (data) => {
    const isValid = Array.isArray(data) && data.every((item) =>
        item !== null && typeof item === 'object' &&
        Object.keys(shape).every((field) => shape[field](item[field])));
    if (!isValid)
        throw new Error('Invalid ' + name + ' received from server');
    return data;
};

const card = { id: isInteger, name: isString, image: isString, description: isString };

export const validateDishes = listValidator('dishes', card);
export const validatePromotions = listValidator('promotions', card);
export const validateLeaders = listValidator('leaders', { ...card, designation: isString });
export const validateComments = listValidator('comments', {
    id: isInteger,
    dishId: isInteger,
    rating: isNumber,
    comment: isString,
    author: isString,
    date: isDate
});
