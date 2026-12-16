@regression @mobile
Feature: Adapt to screen width
  Background:
    Given I am viewing "Bookings"

  Scenario: The last compact width offers a collapsible menu
    When the screen is 810 pixels wide
    And I expand the menu
    Then all eight navigation links are visible
    When I collapse the menu
    Then navigation is hidden

  Scenario: The first wider layout keeps navigation visible
    When the screen is 811 pixels wide
    Then all eight navigation links are visible
    And the menu toggle is hidden

  Scenario: Selecting a section dismisses the phone menu
    When the screen is 390 pixels wide
    And I navigate to "Pictures"
    Then navigation is hidden
    And I reach "Pictures"

  Scenario: Reservation fields fit on a narrow phone
    When the screen is 360 pixels wide
    And I start a new booking
    Then the reservation form fits without horizontal scrolling

  Scenario: Returning to desktop restores the sidebar
    When the screen is 390 pixels wide
    Then navigation is hidden
    When the screen is 1280 pixels wide
    Then all eight navigation links are visible
