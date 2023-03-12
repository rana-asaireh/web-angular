import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LinkWithMicrosoftComponent } from './link-with-microsoft.component';

describe('LinkWithMicrosoftComponent', () => {
	let component: LinkWithMicrosoftComponent;
	let fixture: ComponentFixture<LinkWithMicrosoftComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [LinkWithMicrosoftComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(LinkWithMicrosoftComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
