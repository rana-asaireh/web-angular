import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MainBenefitItemFormComponent } from './main-benefit-item-form.component';

describe('MainBenefitItemFormComponent', () => {
	let component: MainBenefitItemFormComponent;
	let fixture: ComponentFixture<MainBenefitItemFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MainBenefitItemFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MainBenefitItemFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
