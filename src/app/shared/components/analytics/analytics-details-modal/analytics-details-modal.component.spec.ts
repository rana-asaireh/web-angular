import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AnalyticsDetailsModalComponent } from './analytics-details-modal.component';

describe('AnalyticsDetailsModalComponent', () => {
	let component: AnalyticsDetailsModalComponent;
	let fixture: ComponentFixture<AnalyticsDetailsModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AnalyticsDetailsModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AnalyticsDetailsModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
