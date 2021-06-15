import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AcquisitionStatisticsComponent } from './acquisition-statistics.component';

describe('AcquisitionStatisticsComponent', () => {
	let component: AcquisitionStatisticsComponent;
	let fixture: ComponentFixture<AcquisitionStatisticsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AcquisitionStatisticsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AcquisitionStatisticsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
