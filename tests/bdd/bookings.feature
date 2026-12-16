@regression
Feature: Manage reservations
  Background:
    Given I am viewing "Bookings"

  @smoke
  Scenario: Plan a tour on the last day
    When I start a new booking
    And I submit these details
      | Title   | Cathedral  |
      | Date    | 2027-06-19 |
      | Place   | Amalfi     |
      | Type    | Tour       |
      | Details | Meet at 10 |
    Then "Cathedral" shows "2027-06-19 · Amalfi"
    And "Cathedral" shows "Tour · Planned"
    When I navigate to "Home"
    Then the overview counts 3 "Bookings"

  Scenario: Return a confirmed table to planning
    When I edit "The Blue Oar"
    And I submit "Planned" as the "Status"
    Then "The Blue Oar" shows "Dining · Planned"
    And "Lemon Courtyard" shows "Stay · Confirmed"

  Scenario: Change the check-in instructions
    When I edit "Lemon Courtyard"
    And I submit "Collect key at noon" as the "Details"
    Then "Lemon Courtyard" shows "Collect key at noon"

  @negative
  Scenario Outline: Reject a reservation without <field>
    When I edit "The Blue Oar"
    And I submit "" as the "<field>"
    Then the "<field>" prevents saving

    Examples:
      | field |
      | Place |
      | Type  |
