import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BasePayFormComponent } from './base-pay-form.component';

describe('BasePayFormComponent', () => {
	let component: BasePayFormComponent;
	let fixture: ComponentFixture<BasePayFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [BasePayFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(BasePayFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
