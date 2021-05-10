import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MainBenefitItemsFormComponent } from './main-benefit-items-form.component';

describe('MainBenefitItemsFormComponent', () => {
	let component: MainBenefitItemsFormComponent;
	let fixture: ComponentFixture<MainBenefitItemsFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MainBenefitItemsFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MainBenefitItemsFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
