import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BenefitTypeModalComponent } from './benefit-type-modal.component';

describe('BenefitTypeModalComponent', () => {
	let component: BenefitTypeModalComponent;
	let fixture: ComponentFixture<BenefitTypeModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [BenefitTypeModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(BenefitTypeModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
