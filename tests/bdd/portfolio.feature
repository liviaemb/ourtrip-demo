@portfolio @mobile @security @regression
Feature: Public portfolio isolation
  Scenario: Explore and reset a fictional trip
    Given I open the public portfolio without signing in
    When I navigate to the sample bookings and delete a stay
    Then the stay is still missing after reload
    When I reset the portfolio
    Then the original booking returns without any backend requests

  @negative @attachments
  Scenario: A PDF cannot be published as a gallery photo
    Given I open the sample gallery
    When I select a PDF for a new photo
    Then the gallery rejects the file and keeps both sample photos
