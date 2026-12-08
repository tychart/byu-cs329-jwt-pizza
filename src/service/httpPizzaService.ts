import type {
	Endpoints,
	Franchise,
	FranchiseList,
	JWTPayload,
	Menu,
	Order,
	OrderHistory,
	OrderResponse,
	PizzaService,
	Store,
	User,
	UserList,
} from "./pizzaService";

const pizzaServiceUrl = import.meta.env.VITE_PIZZA_SERVICE_URL;
const pizzaFactoryUrl = import.meta.env.VITE_PIZZA_FACTORY_URL;

class HttpPizzaService implements PizzaService {
	async callEndpoint(
		path: string,
		method: string = "GET",
		body?: unknown,
		// biome-ignore lint/suspicious/noExplicitAny: raw JSON response, typed by each caller
	): Promise<any> {
		const headers: Record<string, string> = {
			"Content-Type": "application/json",
		};

		const authToken = localStorage.getItem("token");
		if (authToken) {
			headers.Authorization = `Bearer ${authToken}`;
		}

		const options: RequestInit = {
			method,
			headers,
			credentials: "include",
		};

		if (body) {
			options.body = JSON.stringify(body);
		}

		if (!path.startsWith("http")) {
			path = pizzaServiceUrl + path;
		}

		try {
			const r = await fetch(path, options);
			const j = await r.json();
			if (r.ok) {
				return j;
			}
			return Promise.reject({ code: r.status, message: j.message });
		} catch (e) {
			return Promise.reject({ code: 500, message: (e as Error).message });
		}
	}

	async login(email: string, password: string): Promise<User> {
		const { user, token } = await this.callEndpoint("/api/auth", "PUT", {
			email,
			password,
		});
		localStorage.setItem("token", token);
		return Promise.resolve(user);
	}

	async register(name: string, email: string, password: string): Promise<User> {
		const { user, token } = await this.callEndpoint("/api/auth", "POST", {
			name,
			email,
			password,
		});
		localStorage.setItem("token", token);
		return Promise.resolve(user);
	}

	logout(): void {
		this.callEndpoint("/api/auth", "DELETE");
		localStorage.removeItem("token");
	}

	async getUser(): Promise<User | null> {
		let result: User | null = null;
		if (localStorage.getItem("token")) {
			try {
				result = await this.callEndpoint("/api/user/me");
			} catch (_e) {
				localStorage.removeItem("token");
			}
		}
		return Promise.resolve(result);
	}

	async updateUser(updatedUser: User): Promise<User> {
		const { user, token } = await this.callEndpoint(
			`/api/user/${updatedUser.id}`,
			"PUT",
			updatedUser,
		);
		localStorage.setItem("token", token);
		return Promise.resolve(user);
	}

	async getUsers(
		page: number = 1,
		limit: number = 10,
		nameFilter: string = "*",
	): Promise<UserList> {
		return this.callEndpoint(
			`/api/user?page=${page}&limit=${limit}&name=${nameFilter}`,
		);
	}

	async deleteUser(user: User): Promise<void> {
		return this.callEndpoint(`/api/user/${user.id}`, "DELETE");
	}

	async getMenu(): Promise<Menu> {
		return this.callEndpoint("/api/order/menu");
	}

	async getOrders(_user: User): Promise<OrderHistory> {
		return this.callEndpoint("/api/order");
	}

	async order(order: Order): Promise<OrderResponse> {
		// Prices are server-side authority: the cart keeps local price and
		// description for display, but the service only accepts menuIds.
		return this.callEndpoint("/api/order", "POST", {
			franchiseId: order.franchiseId,
			storeId: order.storeId,
			items: order.items.map((item) => ({ menuId: item.menuId })),
		});
	}

	async verifyOrder(jwt: string): Promise<JWTPayload> {
		return this.callEndpoint(`${pizzaFactoryUrl}/api/order/verify`, "POST", {
			jwt,
		});
	}

	async getFranchise(user: User): Promise<Franchise[]> {
		return this.callEndpoint(`/api/franchise/${user.id}`);
	}

	async createFranchise(franchise: Franchise): Promise<Franchise> {
		return this.callEndpoint("/api/franchise", "POST", franchise);
	}

	async getFranchises(
		page: number = 0,
		limit: number = 10,
		nameFilter: string = "*",
	): Promise<FranchiseList> {
		return this.callEndpoint(
			`/api/franchise?page=${page}&limit=${limit}&name=${nameFilter}`,
		);
	}

	async closeFranchise(franchise: Franchise): Promise<void> {
		return this.callEndpoint(`/api/franchise/${franchise.id}`, "DELETE");
	}

	async createStore(franchise: Franchise, store: Store): Promise<Store> {
		return this.callEndpoint(
			`/api/franchise/${franchise.id}/store`,
			"POST",
			store,
		);
	}

	async closeStore(franchise: Franchise, store: Store): Promise<null> {
		return this.callEndpoint(
			`/api/franchise/${franchise.id}/store/${store.id}`,
			"DELETE",
		);
	}

	async docs(docType: string): Promise<Endpoints> {
		if (docType === "factory") {
			return this.callEndpoint(`${pizzaFactoryUrl}/api/docs`);
		}
		return this.callEndpoint(`/api/docs`);
	}
}

const httpPizzaService = new HttpPizzaService();
export default httpPizzaService;
