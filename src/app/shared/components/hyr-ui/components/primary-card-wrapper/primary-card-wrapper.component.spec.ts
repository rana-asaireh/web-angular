import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PrimaryCardWrapperComponent } from './primary-card-wrapper.component';

describe('PrimaryCardWrapperComponent', () => {
	let component: PrimaryCardWrapperComponent;
	let fixture: ComponentFixture<PrimaryCardWrapperComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [PrimaryCardWrapperComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(PrimaryCardWrapperComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
