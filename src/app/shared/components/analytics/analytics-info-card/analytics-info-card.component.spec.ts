import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AnalyticsInfoCardComponent } from './analytics-info-card.component';

describe('AnalyticsInfoCardComponent', () => {
	let component: AnalyticsInfoCardComponent;
	let fixture: ComponentFixture<AnalyticsInfoCardComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AnalyticsInfoCardComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AnalyticsInfoCardComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
