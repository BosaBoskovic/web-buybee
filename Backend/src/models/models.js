class User {
    constructor(
        id,
        name,
        surname,
        username,
        email,
        phone,
        password,
        birthDate,
        profilePicture,
        description,
        role,
        blocked = false,
        products = [],
        reviews = [],
        averageGrade
    ) {
        this.id = id;
        this.name = name;
        this.surname = surname;
        this.username = username;
        this.email = email;
        this.phone = phone;
        this.password = password;
        this.birthDate = birthDate;
        this.profilePicture = profilePicture;
        this.description = description;
        this.role = role; //Customer, Seller, Admin
        this.blocked = blocked;
        this.products = products;
        this.reviews = reviews;
        this.averageGrade = averageGrade;
    }
}

class Product {
    constructor(
        id,
        name,
        description,
        category, //fixedPrice, auction
        price,
        saleType,
        seller,
        location,
        offers = [],
        status = "InProgress", //InProgress, Sold, Declined, Canceled, Obrada
        reviewedByCustomer = false,
        reviewedBySeller = false,
        deleted
    ) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.image = image;
        this.category = category;
        this.price = price;
        this.saleType = saleType;
        this.datePosted = new Date().toLocaleDateString("sr-RS");
        this.seller = seller;
        this.location = location instanceof Location ? location : null;;
        this.offers = offers;
        this.status = status;
        this.reviewedByCustomer = reviewedByCustomer;
        this.reviewedBySeller = reviewedBySeller;
        this.deleted = deleted;

        this.buyerId = null;       
        this.rejectReason = "";   

    }
}

class Location {
    constructor(longitude, latitude, street, city, postalCode) {
        this.longitude = longitude;
        this.latitude = latitude;
        this.street = street;
        this.city = city;
        this.postalCode = postalCode;
    }
    getFullAddress() {
        return `${this.street}, ${this.city}, ${this.postalCode}`;
    }
}

class Category {
    constructor(id, name) {
        this.id = id;
        this.name = name;
    }
}

class Offer {
    constructor(id, price, customer) {
        this.id = id;
        this.price = price;
        this.customer = customer;
    }
}

class Rating {
    constructor(id, grade, comment, user) {
        this.id = id;
        this.grade = grade;
        this.comment = comment;
        this.date = new Date().toLocaleDateString("sr-RS");
        this.user = user;
    }
}

class ReportUser {
    constructor(
        id,
        reason,
        reportingUser,
        reportedUser,
        status = "Pending" /*Pending, Declined, Accepted*/
    ) {
        this.id = id;
        this.reason = reason;
        this.date = new Date().toLocaleDateString("sr-RS");
        this.reportedUser = reportedUser;
        this.reportingUser = reportingUser;
        this.status = status;
    }
}
