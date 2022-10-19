/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { OffcanvasWrapperComponent } from './offcanvas-wrapper.component';

describe('OffcanvasWrapperComponent', () => {
	let component: OffcanvasWrapperComponent;
	let fixture: ComponentFixture<OffcanvasWrapperComponent>;

	beforeEach(async(() => {
		TestBed.configureTestingModule({
			declarations: [OffcanvasWrapperComponent],
		}).compileComponents();
	}));

	beforeEach(() => {
		fixture = TestBed.createComponent(OffcanvasWrapperComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
