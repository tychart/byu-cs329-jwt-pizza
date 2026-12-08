import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import Button from "../components/button";
import { TrashIcon } from "../icons";
import type {
	Franchise,
	FranchiseList,
	Store,
	User,
	UserList,
} from "../service/pizzaService";
import { Role } from "../service/pizzaService";
import { pizzaService } from "../service/service";
import NotFound from "./notFound";
import View from "./view";

interface Props {
	user: User | null;
}

export default function AdminDashboard(props: Props) {
	const navigate = useNavigate();
	const [franchiseList, setFranchiseList] = useState<FranchiseList>({
		franchises: [],
		more: false,
	});
	const [franchisePage, setFranchisePage] = useState(0);
	const filterFranchiseRef = useRef<HTMLInputElement>(null);
	const [userList, setUserList] = useState<UserList>({
		users: [],
		more: false,
	});
	const [userPage, setUserPage] = useState(1);
	const filterUserRef = useRef<HTMLInputElement>(null);

	// props.user is a refetch trigger (the list is user-scoped) rather than a
	// value the body reads, so the extra dependency is intentional.
	// biome-ignore lint/correctness/useExhaustiveDependencies: user-change trigger
	useEffect(() => {
		(async () => {
			setFranchiseList(await pizzaService.getFranchises(franchisePage, 3, "*"));
		})();
	}, [props.user, franchisePage]);

	useEffect(() => {
		if (!Role.isRole(props.user, Role.Admin)) return;
		(async () => {
			setUserList(await pizzaService.getUsers(userPage, 5, "*"));
		})();
	}, [props.user, userPage]);

	function createFranchise() {
		navigate("/admin-dashboard/create-franchise");
	}

	async function closeFranchise(franchise: Franchise) {
		navigate("/admin-dashboard/close-franchise", {
			state: { franchise: franchise },
		});
	}

	async function closeStore(franchise: Franchise, store: Store) {
		navigate("/admin-dashboard/close-store", {
			state: { franchise: franchise, store: store },
		});
	}

	async function filterFranchises() {
		setFranchiseList(
			await pizzaService.getFranchises(
				franchisePage,
				10,
				`*${filterFranchiseRef.current?.value}*`,
			),
		);
	}

	async function filterUsers() {
		setUserList(
			await pizzaService.getUsers(
				userPage,
				5,
				`*${filterUserRef.current?.value}*`,
			),
		);
	}

	async function deleteUser(user: User) {
		await pizzaService.deleteUser(user);
		setUserList(await pizzaService.getUsers(userPage, 5, "*"));
	}

	let response = <NotFound />;
	if (Role.isRole(props.user, Role.Admin)) {
		response = (
			<View title="Mama Ricci's kitchen">
				<section
					aria-label="Franchises"
					className="text-start py-8 px-4 sm:px-6 lg:px-8"
				>
					<h3 className="text-neutral-100 text-xl">Franchises</h3>
					<div className="bg-neutral-100 overflow-clip my-4">
						<div className="flex flex-col">
							<div className="-m-1.5 overflow-x-auto">
								<div className="p-1.5 min-w-full inline-block align-middle">
									<div className="overflow-hidden">
										<table className="min-w-full divide-y divide-gray-200">
											<thead className="uppercase text-neutral-100 bg-slate-400 border-b-2 border-gray-500">
												<tr>
													{[
														"Franchise",
														"Franchisee",
														"Store",
														"Revenue",
														"Action",
													].map((header) => (
														<th
															key={header}
															scope="col"
															className="px-6 py-3 text-center text-xs font-medium"
														>
															{header}
														</th>
													))}
												</tr>
											</thead>
											{franchiseList.franchises.map((franchise) => {
												return (
													<tbody
														key={franchise.id}
														className="divide-y divide-gray-200"
													>
														<tr className="border-neutral-500 border-t-2">
															<td className="text-start px-2 whitespace-nowrap text-l font-mono text-orange-600">
																{franchise.name}
															</td>
															<td
																className="text-start px-2 whitespace-nowrap text-sm font-normal text-gray-800"
																colSpan={3}
															>
																{franchise.admins
																	?.map((o) => o.name)
																	.join(", ")}
															</td>
															<td className="px-6 py-1 whitespace-nowrap text-end text-sm font-medium">
																<button
																	type="button"
																	className="px-2 py-1 inline-flex items-center gap-x-2 text-sm font-semibold rounded-lg border border-1 border-orange-400 text-orange-400  hover:border-orange-800 hover:text-orange-800"
																	onClick={() => closeFranchise(franchise)}
																>
																	<TrashIcon />
																	Close
																</button>
															</td>
														</tr>

														{franchise.stores.map((store) => {
															return (
																<tr key={store.id} className="bg-neutral-100">
																	<td
																		className="text-end px-2 whitespace-nowrap text-sm text-gray-800"
																		colSpan={3}
																	>
																		{store.name}
																	</td>
																	<td className="text-end px-2 whitespace-nowrap text-sm text-gray-800">
																		{store.totalRevenue?.toLocaleString()} ₿
																	</td>
																	<td className="px-6 py-1 whitespace-nowrap text-end text-sm font-medium">
																		<button
																			type="button"
																			className="px-2 py-1 inline-flex items-center gap-x-2 text-sm font-semibold rounded-lg border border-1 border-orange-400 text-orange-400 hover:border-orange-800 hover:text-orange-800"
																			onClick={() =>
																				closeStore(franchise, store)
																			}
																		>
																			<TrashIcon />
																			Close
																		</button>
																	</td>
																</tr>
															);
														})}
													</tbody>
												);
											})}
											<tfoot>
												<tr>
													<td className="px-1 py-1">
														<input
															type="text"
															ref={filterFranchiseRef}
															name="filterFranchise"
															placeholder="Filter franchises"
															className="px-2 py-1 text-sm border border-gray-300 rounded-lg"
														/>
														<button
															type="submit"
															className="ml-2 px-2 py-1 text-sm font-semibold rounded-lg border border-orange-400 text-orange-400 hover:border-orange-800 hover:text-orange-800"
															onClick={filterFranchises}
														>
															Submit
														</button>
													</td>
													<td
														colSpan={4}
														className="text-end text-sm font-medium"
													>
														<button
															type="button"
															className="w-12 p-1 text-sm font-semibold rounded-lg border border-transparent bg-white text-grey border-grey m-1 hover:bg-orange-200 disabled:bg-neutral-300 "
															onClick={() =>
																setFranchisePage(franchisePage - 1)
															}
															disabled={franchisePage <= 0}
														>
															«
														</button>
														<button
															type="button"
															className="w-12 p-1 text-sm font-semibold rounded-lg border border-transparent bg-white text-grey border-grey m-1 hover:bg-orange-200 disabled:bg-neutral-300"
															onClick={() =>
																setFranchisePage(franchisePage + 1)
															}
															disabled={!franchiseList.more}
														>
															»
														</button>
													</td>
												</tr>
											</tfoot>
										</table>
									</div>
								</div>
							</div>
						</div>
					</div>
				</section>
				<div>
					<Button
						className="w-36 text-xs sm:text-sm sm:w-64"
						title="Add Franchise"
						onPress={createFranchise}
					/>
				</div>
				<section
					aria-label="Users"
					className="text-start py-8 px-4 sm:px-6 lg:px-8"
				>
					<h3 className="text-neutral-100 text-xl">Users</h3>
					<div className="bg-neutral-100 overflow-clip my-4">
						<div className="flex flex-col">
							<div className="-m-1.5 overflow-x-auto">
								<div className="p-1.5 min-w-full inline-block align-middle">
									<div className="overflow-hidden">
										<table className="min-w-full divide-y divide-gray-200">
											<thead className="uppercase text-neutral-100 bg-slate-400 border-b-2 border-gray-500">
												<tr>
													{["Name", "Email", "Role", "Action"].map((header) => (
														<th
															key={header}
															scope="col"
															className="px-6 py-3 text-center text-xs font-medium"
														>
															{header}
														</th>
													))}
												</tr>
											</thead>
											<tbody className="divide-y divide-gray-200">
												{userList.users.map((user, index) => (
													<tr
														key={user.id ?? index}
														className="hover:bg-gray-100"
													>
														<td className="px-6 py-4 whitespace-nowrap text-start text-sm text-gray-800">
															{user.name}
														</td>
														<td className="px-6 py-4 whitespace-nowrap text-start text-sm text-gray-800">
															{user.email}
														</td>
														<td className="px-6 py-4 whitespace-nowrap text-start text-sm text-gray-800">
															{user.roles?.map((role) => role.role).join(", ")}
														</td>
														<td className="px-6 py-1 whitespace-nowrap text-end text-sm font-medium">
															<button
																type="button"
																className="px-2 py-1 inline-flex items-center gap-x-2 text-sm font-semibold rounded-lg border border-1 border-orange-400 text-orange-400 hover:border-orange-800 hover:text-orange-800"
																onClick={() => deleteUser(user)}
															>
																<TrashIcon />
																Delete
															</button>
														</td>
													</tr>
												))}
											</tbody>
											<tfoot>
												<tr>
													<td className="px-1 py-1">
														<input
															type="text"
															ref={filterUserRef}
															name="filterUser"
															placeholder="Filter users"
															className="px-2 py-1 text-sm border border-gray-300 rounded-lg"
														/>
														<button
															type="submit"
															className="ml-2 px-2 py-1 text-sm font-semibold rounded-lg border border-orange-400 text-orange-400 hover:border-orange-800 hover:text-orange-800"
															onClick={filterUsers}
														>
															Submit
														</button>
													</td>
													<td
														colSpan={3}
														className="text-end text-sm font-medium"
													>
														<button
															type="button"
															className="w-12 p-1 text-sm font-semibold rounded-lg border border-transparent bg-white text-grey border-grey m-1 hover:bg-orange-200 disabled:bg-neutral-300"
															onClick={() => setUserPage(userPage - 1)}
															disabled={userPage <= 1}
														>
															«
														</button>
														<button
															type="button"
															className="w-12 p-1 text-sm font-semibold rounded-lg border border-transparent bg-white text-grey border-grey m-1 hover:bg-orange-200 disabled:bg-neutral-300"
															onClick={() => setUserPage(userPage + 1)}
															disabled={!userList.more}
														>
															»
														</button>
													</td>
												</tr>
											</tfoot>
										</table>
									</div>
								</div>
							</div>
						</div>
					</div>
				</section>
			</View>
		);
	}

	return response;
}
