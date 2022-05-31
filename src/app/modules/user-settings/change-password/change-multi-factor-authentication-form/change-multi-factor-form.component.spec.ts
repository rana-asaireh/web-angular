import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangeMultiFactorFormComponent } from './change-multi-factor-form.component';

describe('ChangeMultiFactorFormComponent', () => {
	let component: ChangeMultiFactorFormComponent;
	let fixture: ComponentFixture<ChangeMultiFactorFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ChangeMultiFactorFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ChangeMultiFactorFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
