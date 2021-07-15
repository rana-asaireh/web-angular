import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedApplicationItemStatusComponent } from './shared-application-item-status.component';

describe('SharedApplicationItemStatusComponent', () => {
	let component: SharedApplicationItemStatusComponent;
	let fixture: ComponentFixture<SharedApplicationItemStatusComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedApplicationItemStatusComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedApplicationItemStatusComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
