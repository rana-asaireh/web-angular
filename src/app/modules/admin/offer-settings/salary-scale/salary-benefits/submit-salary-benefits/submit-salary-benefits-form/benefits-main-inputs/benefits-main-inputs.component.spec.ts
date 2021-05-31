import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BenefitsMainInputsComponent } from './benefits-main-inputs.component';

describe('BenefitsMainInputsComponent', () => {
	let component: BenefitsMainInputsComponent;
	let fixture: ComponentFixture<BenefitsMainInputsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [BenefitsMainInputsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(BenefitsMainInputsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
