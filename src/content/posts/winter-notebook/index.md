---
title: "A Winter Notebook"
description: "Pages written with cold hands, kept because winter is a good editor."
date: 2025-11-30
category: Notes
tags: [notebook, winter, notes]
---

![A quiet interior scene](/assets/gallery/g10.webp)

## Cold Hands

Winter is a good editor. It removes everything that was only there to fill space: the extra sentence, the second adjective, the paragraph written to prove I had been thinking.

These pages were written with cold hands, which is another way of saying they were written quickly. Quick writing is not always bad writing. Sometimes it is writing that has not yet learned to lie.

## What Stayed

A few things stayed: a list of books read in the dark, a diagram of a room I have never lived in, and one sentence I still cannot explain. The notebook keeps them without asking why.

When spring arrives I will read this again and decide which of them were real.
 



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
