#include <iostream>
#include <ctime>
#include <thread>
#include <chrono>

// Clang
// winget install --scope machine LLVM.LLVM

using namespace std;
using namespace chrono;

const auto NEW_YEAR = 1798729200;

int main(void) {
    auto last = -1;

    while (1) {
        auto current = time(nullptr);
        auto diff = NEW_YEAR - current; 

        if (diff < 0) break;
        if  (last != diff) {
            system("cls");
            cout << (diff) << endl;
            last = diff;
        }

        this_thread::sleep_for(milliseconds(50));
    }
    return 0;
}
