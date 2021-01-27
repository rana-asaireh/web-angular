import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VisaStatusesComponent } from './visa-statuses.component';

describe('VisaStatusesComponent', () => {
	let component: VisaStatusesComponent;
	let fixture: ComponentFixture<VisaStatusesComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [VisaStatusesComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(VisaStatusesComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
