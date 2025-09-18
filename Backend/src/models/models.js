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
        blocked,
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
        this.role = role;
        this.blocked = blocked;
        this.averageGrade = averageGrade;
    }
}

class Product {
    constructor(id, name, description, category, price, saleType, deleted) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.category = category;
        this.price = price;
        this.saleType = saleType;
        this.datePosted = new Date().toLocaleDateString("sr-RS");
        this.deleted = deleted;
    }
}

class Location {
    constructor(id, longitude, latitude, street, city, postalCode) {
        this.id = id;
        this.longitude = longitude;
        this.latitude = latitude;
        this.street = street;
        this.city = city;
        this.postalCode = postalCode;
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
    constructor(id, grade, comment, date, user) {
        this.id = id;
        this.grade = grade;
        this.comment = comment;
        this.date = date;
        this.user = user;
    }
}

class ReportUser {
    constructor(id, reason, date, reportingUser, reportedUser, status) {
        this.id = id;
        this.reason = reason;
        this.date = date;
        this.reportedUser = reportedUser;
        this.reportingUser = reportingUser;
        this.status = status;
    }
}
