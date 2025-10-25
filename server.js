//Packages for hosting webserver
const express = require("express")
const session = require("express-session")
const { userInfo, type } = require("os")
const path = require("path")
const db = require("siennasql")
db.connect("dominos.db")


let user

const app = express()

//Hosting the webserver
app.use(express.urlencoded({ extended: true }))
app.use(express.static(path.join(__dirname, "public")))

app.use(
    session(
        {
            secret: "puffin",
            resave: false,
            saveUninitialized: true,
            cookie: {
                maxAge: 60000 * 60
            }
        }
    )
)


app.use(express.json())

app.listen(80, function () { console.log("Listening on port 80") })


//Talks to register.html allowing users to register their account to the application
app.get(
    "/register",
    async function(request, response) {
        let data = request.query.info
       
        information = data.split(",")

        //Intaking and cleaning the inputted informaiton
        username = information[0].trim()
        password = information[1].trim()
        //Writing SQL check to see if the email already exists within the database
        let sqlCheck = "SELECT * FROM USERS WHERE EMAIL = ?"
        results = db.run(sqlCheck, [username])

        //Running a check, if the email isn't in the system then it will insert it into the DB allowing the user to login and access the application
        if (results.length == 0) {
            let sql = "INSERT INTO USERS(EMAIL, PASSWORD) VALUES(?, ?) "
            db.run(sql, [username, password])
        } else {
            console.log("USER ALREADY EXISTS")
        }
        response.json("SUCCESS")
    }


)

//Talks to index.html, allows the user to login and access the web application.
app.get(
    "/login",
    async function(request, response) {
        let data = request.query.info
       
        information = data.split(",")

        //Cleaning up the user inputs
        username = information[0].trim()
        password = information[1].trim()

        //Checking to see if the email exists within the DB
        let sql = "SELECT * FROM USERS WHERE EMAIL = ?"

        results = db.run(sql, [username])   
        
        //If the relevant email exists within the system then it also checks to see if the passwords match up to validate the user
        if (results.length > 0) {
            if (results[0].PASSWORD == password) {
                console.log("IS CORRECT USER")
                user = username
                response.json("SUCCESS")
                return
            }
        }
        response.json("fail")
    
    }


)

//Talks to createOffer.html
app.get(
    "/SubmitOffer",
    async function (request, response) {
        let data = request.query.information
        currentOfferInfo = data.split(",")

        //Receiving and declaring variables to hold the informaiton from the user's offer they have created
        let fromUser = currentOfferInfo[0]
        let toUser = currentOfferInfo[1]
        let item = currentOfferInfo[2]
        let quantity = currentOfferInfo[3]

        //Inserting the relevant data into the DB
        let sql = "INSERT INTO TRADE(USER_FROM, USER_TO, ITEM, QUANTITY) VALUES(?, ?, ?, ?)"
        //Executing the SQL statement
        db.run(sql, [fromUser, toUser, item, quantity])



        response.json("SUCCESS")

    }

)

//Talks to viewOffers.html
app.get(
    "/requestOffers",
    async function (request, response) {
        let email = request.query.info

        //Selecting and returning all requests from the TRADE table in the DB
        let sql = "SELECT * FROM TRADE WHERE USER_TO = ? ORDER BY USER_FROM"
        let results = db.run(sql, [email])
        
        
        response.json(results)
    }
)

//Talks to viewOutcomes.html
app.get(
    "/Outcome",
    async function (request, response) {
        let information = request.query.information
        console.log(information)
        currentOfferInfo = information.split(",")

        //Intaking and assigning the user's offer that they have approved/declined
        let fromUser = currentOfferInfo[0]
        let toUser = currentOfferInfo[1]
        let item = currentOfferInfo[2]
        let quantity = currentOfferInfo[3]
        let outcome = currentOfferInfo[4]

        //Inserting said data into the DB
        let sql = "INSERT INTO OUTCOME(USER_FROM, USER_TO, ITEM, QUANTITY, OUTCOME) VALUES(?, ?, ?, ?, ?)"
        //Executing the SQL statment
        db.run(sql, [fromUser, toUser, item, quantity, outcome])

        //Finding the relevant record in the TRADE table
        let retrieveIDSQL = "SELECT ID FROM TRADE WHERE USER_FROM = ? AND USER_TO = ? AND ITEM = ?"
        
        recordID = db.run(retrieveIDSQL, [fromUser, toUser, item])
        console.log(recordID[0].ID)
        
        //DELETING said record from the TRADE table after inserting it into the OUTCOME table
        let SQLdelete = "DELETE FROM TRADE WHERE ID = ?"
        db.run(SQLdelete, [recordID[0].ID])

        response.json("SUCCESS")
    }
)

//Talks to viewOutcomes.html
app.get(
    "/OutcomeRequest",
    async function (request, response) {
        let typeOutcome = request.query.typeOutcome
        console.log(typeOutcome)
        //Retrieving the data from the OUTCOME table of the DB
        let sql = "SELECT * FROM OUTCOME WHERE USER_FROM = ? AND OUTCOME = ?"
        let results = db.run(sql, [user, typeOutcome])


        response.json(results)
    }
)


app.get(
    "/userdetails",
    async function(request, response) {
        //Just sends the user's email to where it is called
        response.json(user)
    }
)

