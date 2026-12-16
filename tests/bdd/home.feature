@regression @smoke
Feature: Home shortcuts
  Background:
    Given I am viewing "Home"

  Scenario Outline: Follow <shortcut> from the overview
    When I follow the trip shortcut "<shortcut>"
    Then I reach "<section>"
    And the trip shows "<detail>"

    Examples:
      | shortcut           | section   | detail                 |
      | Explore the route  | The Route | Bia, Ravi, Nina        |
      | Bookings           | Bookings  | Lemon Courtyard        |
      | Tickets            | Tickets   | DEMO-021               |
      | €921.10 left       | My Money  | €950.00 budget         |
      | 2 shared expenses  | Split It  | Ravi paid €73.50       |
      | Open album         | Pictures  | A walk along the bay   |
