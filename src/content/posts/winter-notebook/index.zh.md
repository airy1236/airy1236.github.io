---
title: "冬天的笔记本"
description: "用冰冷的手写下的页码，因为冬天是一位好编辑而留下。"
date: 2025-11-30
category: Notes
tags: [notebook, winter, notes]
---

![安静的室内一景](/assets/gallery/g10.webp)

## 冰冷的手 

冬天是一位好编辑。它会删掉一切只是为了填满空间的东西：多出来的一句话、第二个形容词、为了证明我思考过而写下的那一段。

这些页码是用冰冷的手写下的，换句话说，是很快写下的。快速写作不一定是坏写作，有时它只是还没学会撒谎的写作。

## 留下的东西

有几样东西留了下来：一份在黑暗里读过的书单、一张我从未住过的房间的平面图，以及一句我至今无法解释的话。笔记本留着它们，不问为什么。

等春天到来，我会再读一遍，决定其中哪些是真的。



| Column | Column |
| --- | --- |
| Cell | Cell |




```c++
#include <stdio.h>

/* ---------- 内联汇编版本 ---------- */
/* 计算 a + b，x86-64 System V ABI：参数在 edi, esi，返回值在 eax */
static inline int add_inline(int a, int b) {
    int result;

    __asm__ volatile (
        "movl %1, %0\n\t"   /* result = a */
        "addl %2, %0"       /* result += b */
        : "=r"(result)      /* 输出：result 放在通用寄存器 */
        : "r"(a), "r"(b)    /* 输入：a、b 放在通用寄存器 */
        : "cc"              /* 告诉编译器：会修改条件码寄存器 */
    );

    return result;
}

/* ---------- 声明外部汇编函数 ---------- */
extern int add_asm(int a, int b);

int main(void) {
    int x = 10;
    int y = 32;

    int r1 = add_inline(x, y);
    int r2 = add_asm(x, y);

    printf("add_inline(%d, %d) = %d\n", x, y, r1);
    printf("add_asm(%d, %d)    = %d\n", x, y, r2);

    return 0;
}
``` 
