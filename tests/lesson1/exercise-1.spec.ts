import { test, expect } from '@playwright/test';

test.describe('E2E flow', () => {

    test('Uer Register ', { tag: [`@ui`] }, async ({ page }) => {

        // =============================
        // ====== TEST DATA ============
        // =============================
        const userData = {
            username: 'Trangdt98',
            email: 'doantrang@gmail.com',
            gender: 'Female',
            hobbies: ['Reading', 'Traveling', 'Cooking'],
            interests: ['technology', 'music'],
            country: 'Australia',
            dob: '1998-08-02',
            bio: 'I am a new member',
            rating: '8',
            starRating: '4.9'
        };

        // =============================
        // ====== NAVIGATION ===========
        // =============================
        await test.step('Navigate to Register Page', async () => {
            await page.goto('https://material.playwrightvn.com/index.html');

            await page.getByRole('link', {
                name: 'Bài học 1: Register Page (có đủ các element)'
            }).click();

            await expect(
                page.getByRole('heading', { name: 'User Registration' })
            ).toBeVisible();
        });

        // =============================
        // ====== FILL BASIC INFO ======
        // =============================
        await test.step('Fill basic information', async () => {
            await page.getByLabel('Username:').fill(userData.username);
            await page.getByLabel('Email').fill(userData.email);

            await page.getByRole('radio', {
                name: userData.gender,
                exact: true
            }).check();
        });

        // =============================
        // ====== SELECT OPTIONS =======
        // =============================
        await test.step('Select hobbies, interests, country', async () => {

            for (const hobby of userData.hobbies) {
                await page.getByLabel(hobby).check();
            }

            await page.getByLabel('Interests')
                .selectOption(userData.interests);

            await page.getByLabel('Country')
                .selectOption({ label: userData.country });
        });

        // =============================
        // ====== ADDITIONAL INFO ======
        // =============================
        await test.step('Fill additional information', async () => {

            await page.getByLabel('Date of Birth')
                .fill(userData.dob);

            await page.getByLabel('Profile Picture')
                .setInputFiles('tests/lesson1/init new playwright projetc.txt');

            await page.getByLabel('Biography')
                .fill(userData.bio);

            // Slider
            await page.getByRole('slider').evaluate(
                (el, value) => {
                    const input = el as HTMLInputElement;
                    input.value = value;
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                },
                userData.rating
            );

            // Color picker
            await page.locator('#favcolor').fill('#00ff00');

            // Newsletter
            await page.getByLabel('Subscribe').check();

            // Toggle switch
            await page.locator('label.switch').click();
        });

        // =============================
        // ====== STAR RATING ==========
        // =============================
        await test.step('Select star rating', async () => {
            const rating = page.locator('#starRating');
            const box = await rating.boundingBox();

            if (box) {
                await rating.click({
                    position: {
                        x: box.width - 1,
                        y: box.height / 2
                    }
                });
            }

            await expect(rating)
                .toHaveAttribute('data-rating', userData.starRating);
        });

        // =============================
        // ====== SUBMIT FORM ==========
        // =============================
        await test.step('Submit registration form', async () => {
            await page.getByRole('button', { name: 'Register' }).click();
        });

        // =============================
        // ====== VERIFY TABLE =========
        // =============================
        await test.step('Verify registered data in table', async () => {

            const lastRow = page.locator('#userTable tbody tr').last();

            await expect(lastRow.locator('td').nth(1))
                .toHaveText(userData.username);

            await expect(lastRow.locator('td').nth(2))
                .toHaveText(userData.email);

            const infoCell = lastRow.locator('td').nth(3);

            await expect(infoCell).toContainText('Gender: female');
            await expect(infoCell).toContainText('Country: australia');
            await expect(infoCell).toContainText('Rating: 8');
            await expect(infoCell).toContainText('Newsletter: Yes');
            await expect(infoCell).toContainText('Enable Feature: Yes');
            await expect(infoCell).toContainText(`Star Rating: ${userData.starRating}`);
        });

        // =============================
        // ====== VERIFY RESET =========
        // =============================
        await test.step('Verify form reset after submission', async () => {

            await expect(page.getByLabel('Username:')).toHaveValue('');
            await expect(page.getByLabel('Email')).toHaveValue('');

            await expect(
                page.getByRole('radio', { name: 'Male', exact: true })
            ).not.toBeChecked();

            await expect(
                page.getByRole('radio', { name: 'Female', exact: true })
            ).not.toBeChecked();

            for (const hobby of userData.hobbies) {
                await expect(page.getByLabel(hobby)).not.toBeChecked();
            }

            await expect(page.getByLabel('Interests')).toHaveValues([]);
            await expect(page.getByLabel('Date of Birth')).toHaveValue('');
            await expect(page.getByLabel('Biography')).toHaveValue('');
            await expect(page.locator('#favcolor')).toHaveValue('#ff0000');
            await expect(page.locator('#colorDisplay'))
                .toHaveText('#ff0000');
            await expect(page.getByLabel('Subscribe')).not.toBeChecked();
            await expect(page.locator('#toggleOption')).not.toBeChecked();
            await expect(page.locator('#starRating'))
                .toHaveAttribute('data-rating', userData.starRating);
        });

    });
    test("Add product and check calculation result", { tag: [`@ui`] }, async ({ page }) => {
        await test.step('Product page', async () => {
            await page.goto('https://material.playwrightvn.com/index.html');

            await page.getByRole('link', {
                name: 'Bài học 2: Product page'
            }).click();

            await expect(
                page.getByRole('heading', { name: 'Simple E-commerce' })
            ).toBeVisible();
        });
        await test.step('Add to cart 2 products 1', async () => {
            await page.locator('//button[@data-product-id="1"]').dblclick();
        });
        await test.step('Add to cart 3 products 2', async () => {
            for (let i = 0; i < 3; i++) {
                await page.click('//button[@data-product-id="2"]');
            };
        });
        await test.step('Verify cart content matches added products', async () => {

            const rows = page.locator('#cart-items tr');
            const rowCount = await rows.count();

            expect(rowCount).toBe(2);

            // Verify Product 1
            const row1 = rows.nth(0);
            await expect(row1.locator('td').nth(0)).toHaveText('Product 1');
            await expect(row1.locator('td').nth(1)).toHaveText('$10.00');
            await expect(row1.locator('td').nth(2)).toHaveText('2');

            // Verify Product 2
            const row2 = rows.nth(1);
            await expect(row2.locator('td').nth(0)).toHaveText('Product 2');
            await expect(row2.locator('td').nth(1)).toHaveText('$20.00');
            await expect(row2.locator('td').nth(2)).toHaveText('3');

        });
        await test.step('Verify cart calculation logic', async () => {

            const rows = page.locator('#cart-items tr');
            const rowCount = await rows.count();

            let calculatedGrandTotal = 0;

            for (let i = 0; i < rowCount; i++) {

                const row = rows.nth(i);

                const price = parseFloat(
                    (await row.locator('td').nth(1).textContent())!
                        .replace('$', '')
                );

                const quantity = parseInt(
                    (await row.locator('td').nth(2).textContent())!
                );

                const displayedTotal = parseFloat(
                    (await row.locator('td').nth(3).textContent())!
                        .replace('$', '')
                );

                const expectedTotal = price * quantity;

                expect(displayedTotal).toBe(expectedTotal);

                calculatedGrandTotal += expectedTotal;
            }

            const grandTotalText = await page.locator('text=Total Price:')
                .locator('..')
                .textContent();

            const displayedGrandTotal = parseFloat(
                grandTotalText!.replace('Total Price:', '')
                    .replace('$', '')
            );

            expect(displayedGrandTotal).toBe(calculatedGrandTotal);

        });
    });
    test('Todo List - Add 100 & Delete odd numbers', async ({ page }) => {

        await test.step('Navigate to To-do List page', async () => {
            await page.goto('https://material.playwrightvn.com/');
            await page.click('//a[@href="03-xpath-todo-list.html"]');
        });

        await test.step('Add 100 todo items', async () => {
            for (let i = 0; i < 100; i++) {
                await page.locator('#new-task').fill(`Todo ${i}`);
                await page.locator('#add-task').click();
            }
        });

        await test.step('Verify 100 todos are added successfully', async () => {
            await expect(page.locator('#task-list li')).toHaveCount(100);
        });

        await test.step('Delete all odd-numbered todos', async () => {

            page.on('dialog', async dialog => await dialog.accept());

            for (let i = 1; i < 100; i += 2) {
                await page.locator(
                    `//span[text()="Todo ${i}"]/following-sibling::div//button[text()="Delete"]`
                ).click();
            }
        });

        await test.step('Verify only 50 todos remain after deletion', async () => {
            await expect(page.locator('#task-list li')).toHaveCount(50);
        });

        await test.step('Verify odd-numbered todos are removed', async () => {
            for (let i = 1; i < 100; i += 2) {
                await expect(
                    page.locator(`//span[text()="Todo ${i}"]`)
                ).toHaveCount(0);
            }
        });

        await test.step('Verify even-numbered todos still exist', async () => {
            for (let i = 0; i < 100; i += 2) {
                await expect(
                    page.locator(`//span[text()="Todo ${i}"]`)
                ).toBeVisible();
            }
        });
    });
});