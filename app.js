if (process.env.NODE_ENV != "production") {
    require("dotenv").config();
}

const express = require("express");

const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const ExpressError = require("./utils/ExpressError");

const listingRouter = require("./routes/listing");
const reviewRouter = require("./routes/review");
const userRouter = require("./routes/user.js");

// =================== DATABASE ===================

const dbUrl = process.env.MONGO_URL || process.env.ATLASDB_URL;
const sessionSecret = process.env.SESSION_SECRET || process.env.SECRET;

if (!dbUrl) throw new Error("Missing MONGO_URL (or legacy ATLASDB_URL) environment variable.");
if (!sessionSecret) throw new Error("Missing SESSION_SECRET (or legacy SECRET) environment variable.");

async function main() {
    await mongoose.connect(dbUrl);
}

main()
    .then(() => console.log("Connected to DB"))
    .catch((err) => console.log(err));

// =================== VIEW ENGINE ===================

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsMate);

// =================== MIDDLEWARE ===================

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

// =================== SESSION ===================
// =================== SESSION ===================

const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: sessionSecret,
    },
    touchAfter: 24 * 3600,
});

store.on("error", (err) => {
    console.log("ERROR IN MONGO SESSION STORE:", err);
});

const sessionOptions = {
    store,
    secret: sessionSecret,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
    },
};

app.use(session(sessionOptions));
app.use(flash());

// =================== PASSPORT ===================

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// =================== LOCALS ===================

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
});

// =================== HOME ===================

// app.get("/", (req, res) => {
//     res.send("Hi, I am Groot");
// });

// =================== ROUTES ===================

app.get("/", (req, res) => res.redirect("/listings"));

app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);

// =================== 404 ===================

app.use((req, res, next) => {
    next(new ExpressError(404, "Page Not Found!"));
});

// =================== ERROR ===================

app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something went wrong!" } = err;

    if (err.name === "MulterError") {
        statusCode = 400;
        message = "Image upload failed. Please choose a JPG, JPEG, or PNG under 5 MB.";
    }
    console.error(err);
    res.status(statusCode).render("error.ejs", { statusCode, message });
});

// =================== SERVER ===================

app.listen(8080, () => {
    console.log("Server is listening on port 8080");
});
