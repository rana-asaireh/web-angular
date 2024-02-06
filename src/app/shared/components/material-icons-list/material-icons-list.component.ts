import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
	selector: 'hyr-material-icons-list',
	templateUrl: './material-icons-list.component.html',
	styleUrls: ['./material-icons-list.component.scss'],
})
export class MaterialIconsListComponent {
	@Input() selectedIcon: string | undefined = '';
	@Output() iconSelected = new EventEmitter<string>();
	//*TODO: ADD MORE ICONS
	iconsList = [
		'ri-home-2-line',
		'task_alt',
		'ri-search-line',
		'ri-account-circle-fill',
		'ri-settings-4-fill',
		'ri-shopping-cart-2-fill',
		'ri-heart-line',
		'face',
		'ri-global-line',
		'ri-calendar-event-fill',
		'ri-thumb-up-fill',
		'ri-verified-badge-fill',
		'ri-dashboard-fill',
		'ri-checkbox-circle-line',
		'ri-question-answer-fill',
		'ri-lightbulb-fill',
		'ri-shopping-bag-fill',
		'ri-user-3-line',
		'ri-bank-fill',
		'ri-star-fill',
		'work',
		'ri-store-3-fill',
		'ri-account-box-fill',
		'touch_app',
		'thumb_up_off_alt',
		'ri-bar-chart-fill',
		'assignment_ind',
		'card_giftcard',
		'ri-flight-takeoff-fill',
		'book',
		'ri-auction-fill',
		'loyalty',
		'table_view',
		'ri-team-fill',
		'ri-group-fill',
		'ri-graduation-cap-fill',
		'ri-earth-fill',
		'engineering',
		'psychology',
		'luggage',
		'markunread',
		'contact_phone',
		'flight',
		'medical_services',
		'lunch_dining',
		'delivery_dining',
		'ri-car-fill',
		'ri-train-fill',
		'ri-sailboat-fill',
		'ri-store-line',
		'apartment',
		'flatware',
	];

	constructor() {}
}
