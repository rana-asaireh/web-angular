import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RemixIconsListComponent } from './remix-icons-list.component';

describe('RemixIconsListComponent', () => {
	let component: RemixIconsListComponent;
	let fixture: ComponentFixture<RemixIconsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RemixIconsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RemixIconsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
