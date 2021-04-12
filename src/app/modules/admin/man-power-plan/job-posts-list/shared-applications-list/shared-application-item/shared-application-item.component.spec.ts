import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedApplicationItemComponent } from './shared-application-item.component';

describe('SharedApplicationItemComponent', () => {
	let component: SharedApplicationItemComponent;
	let fixture: ComponentFixture<SharedApplicationItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedApplicationItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedApplicationItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
