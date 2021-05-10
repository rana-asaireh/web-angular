import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubBenefitItemFormComponent } from './sub-benefit-item-form.component';

describe('SubBenefitItemFormComponent', () => {
	let component: SubBenefitItemFormComponent;
	let fixture: ComponentFixture<SubBenefitItemFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SubBenefitItemFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SubBenefitItemFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
