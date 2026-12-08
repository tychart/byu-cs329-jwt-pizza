import httpPizzaService from "./httpPizzaService";
import type { PizzaService } from "./pizzaService";

const pizzaService: PizzaService = httpPizzaService;

export { pizzaService };
