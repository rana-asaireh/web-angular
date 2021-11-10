import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompensationAndBenefitCardComponent } from './compensation-and-benefit-card.component';

describe('CompensationAndBenefitCardComponent', () => {
	let component: CompensationAndBenefitCardComponent;
	let fixture: ComponentFixture<CompensationAndBenefitCardComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CompensationAndBenefitCardComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CompensationAndBenefitCardComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
