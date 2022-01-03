import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
	selector: 'hyr-material-icons-list',
	templateUrl: './material-icons-list.component.html',
	styleUrls: ['./material-icons-list.component.scss'],
})
export class MaterialIconsListComponent implements OnInit {
	@Input() selectedIcon: string | undefined = '';
	@Output() iconSelected = new EventEmitter<string>();
	iconsList = [
		'task_alt',
		'search',
		'account_circle',
		'settings',
		'shopping_cart',
		'favorite_border',
		'face',
		'language',
		'event',
		'thumb_up',
		'verified',
		'dashboard',
		'check_circle_outline',
		'question_answer',
		'lightbulb',
		'shopping_bag',
		'perm_identity',
		'account_balance',
		'star_rate',
		'work',
		'store',
		'account_box',
		'touch_app',
		'thumb_up_off_alt',
		'leaderboard',
		'assignment_ind',
		'card_giftcard',
		'flight_takeoff',
		'book',
		'gavel',
		'loyalty',
		'table_view',
		'groups',
		'people',
		'school',
		'public',
		'engineering',
		'psychology',
		'luggage',
		'markunread',
		'contact_phone',
		'flight',
		'medical_services',
		'lunch_dining',
		'delivery_dining',
		'directions_car_filled',
		'train',
		'sailing',
		'storefront',
		'apartment',
		'flatware',
	];

	constructor() {}

	ngOnInit(): void {}
}
