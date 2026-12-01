# Demo Salon — test cases

Site: Demo Salon (DEMO — a made-up business, not a real client). Each check runs twice: on a computer (1280×800) and on a phone (390×844).
The booking form is a demo and sends nothing; no real messages are sent by these checks.

| ID | Page | Steps | Expected result | Priority |
|---|---|---|---|---|
| TC-01 | Home | Open the home page. | The page opens, shows "Demo Salon", the main heading and the demo label. | High |
| TC-02 | All | Click each link in the main menu: Home, Services, Book, Contact. | Each link opens the right page with the right heading. | High |
| TC-03 | Services | Open the Services page. | All 5 services are listed, each with a price in pounds (£). | High |
| TC-04 | Home | Click the "Book now" button. | The booking page opens. | High |
| TC-05 | Book | Press "Request booking" without filling anything in. | An error shows under every field and nothing is booked. | High |
| TC-06 | Book | Fill in the form with an email address that has no "@". | The form says "Please enter a valid email address." and nothing is booked. | Medium |
| TC-07 | Book | Fill in name, email, service and date, then press "Request booking". | A thank-you message shows with the name and service. Nothing is sent anywhere. | High |
| TC-08 | Contact | Open the Contact page. | Phone number, email address and opening hours are shown. | Medium |
| TC-09 | All | Open every page and look at the images and page titles. | Every page has a title and no image is broken. | Medium |
| TC-10 | All | Open every page and check its width. | No page scrolls sideways; everything fits the screen. | Medium |
