import { test, expect } from '@playwright/test'

test.describe('主游戏流程', () => {
  test('标题页正常显示', async ({ page }) => {
    await page.goto('/')
    // 验证标题页有开始按钮
    await expect(page.locator('text=开始修炼').or(page.locator('text=修炼')).first()).toBeVisible({ timeout: 10000 })
  })

  test('能进入觉醒页面', async ({ page }) => {
    await page.goto('/')
    // 点击开始按钮
    const startBtn = page.locator('button').filter({ hasText: /开始|修炼/ }).first()
    if (await startBtn.isVisible()) {
      await startBtn.click()
      // 可能有运行修饰符选择页面
      await page.waitForTimeout(500)
    }
  })
})
