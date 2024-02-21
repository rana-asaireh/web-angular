import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SuccessRegisteredComponent } from './success-registered.component';

describe('SuccessRegisteredComponent', () => {
	let component: SuccessRegisteredComponent;
	let fixture: ComponentFixture<SuccessRegisteredComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SuccessRegisteredComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SuccessRegisteredComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
