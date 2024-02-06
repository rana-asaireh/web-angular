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
		'ri-checkbox-circle-line',
		'ri-search-line',
		'ri-account-circle-fill',
		'ri-settings-4-fill',
		'ri-shopping-cart-2-fill',
		'ri-heart-line',
		'ri-user-4-line',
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
		'ri-briefcase-3-fill',
		'ri-store-3-fill',
		'ri-account-box-fill',
		'ri-tablet-line',
		'ri-thumb-up-line',
		'ri-bar-chart-fill',
		'ri-file-user-fill',
		'ri-gift-line',
		'ri-flight-takeoff-fill',
		'ri-git-repository-line',
		'ri-auction-fill',
		'ri-price-tag-3-line',
		'ri-table-view',
		'ri-team-fill',
		'ri-group-fill',
		'ri-graduation-cap-fill',
		'ri-earth-fill',
		'ri-user-settings-line',
		'ri-mental-health-line',
		'ri-luggage-deposit-line',
		'ri-mail-line',
		'ri-phone-line',
		'ri-plane-line',
		'ri-hospital-line',
		'ri-bowl-line',
		'ri-e-bike-2-line',
		'ri-car-fill',
		'ri-train-fill',
		'ri-sailboat-fill',
		'ri-store-line',
		'ri-building-line',
		'ri-restaurant-line',
	];

	constructor() {}
}
